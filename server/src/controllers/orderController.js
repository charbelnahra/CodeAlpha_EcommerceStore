const prisma = require("../config/prisma");

// ============================================================
// POST /api/orders/checkout
// ============================================================

exports.checkout = async (req, res) => {
  try {
    const {
      addressId,
      shippingFullName,
      shippingPhone,
      shippingStreet,
      shippingCity,
      shippingCountry,
      shippingPostalCode,
      couponCode,
    } = req.body || {};

    let shippingAddress;

    // ========================================================
    // VALIDATE SHIPPING ADDRESS
    // ========================================================

    if (addressId !== undefined) {
      const parsedAddressId = Number(addressId);

      if (!Number.isInteger(parsedAddressId) || parsedAddressId < 1) {
        return res.status(400).json({ message: "Invalid address ID" });
      }

      shippingAddress = await prisma.address.findFirst({
        where: {
          id: parsedAddressId,
          userId: req.user.id,
        },
      });

      if (!shippingAddress) {
        return res.status(404).json({
          message: "Shipping address not found",
        });
      }
    } else {
      if (
        typeof shippingFullName !== "string" ||
        !shippingFullName.trim() ||
        typeof shippingPhone !== "string" ||
        !shippingPhone.trim() ||
        typeof shippingStreet !== "string" ||
        !shippingStreet.trim() ||
        typeof shippingCity !== "string" ||
        !shippingCity.trim() ||
        typeof shippingCountry !== "string" ||
        !shippingCountry.trim()
      ) {
        return res.status(400).json({
          message: "Complete shipping information is required",
        });
      }

      shippingAddress = {
        fullName: shippingFullName.trim(),
        phone: shippingPhone.trim(),
        street: shippingStreet.trim(),
        city: shippingCity.trim(),
        country: shippingCountry.trim(),
        postalCode:
          typeof shippingPostalCode === "string"
            ? shippingPostalCode.trim() || null
            : null,
      };
    }

    // ========================================================
    // CHECKOUT TRANSACTION
    // ========================================================

    const order = await prisma.$transaction(
      async (tx) => {
        const cart = await tx.cart.findUnique({
          where: { userId: req.user.id },
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        });

        if (!cart || cart.items.length === 0) {
          throw new Error("CART_EMPTY");
        }

        // Calculate original cart total.
        let subtotal = 0;

        for (const item of cart.items) {
          if (!item.product.isActive) {
            throw new Error("PRODUCT_UNAVAILABLE");
          }

          if (item.quantity > item.product.stockQuantity) {
            throw new Error("INSUFFICIENT_STOCK");
          }

          subtotal += Number(item.product.price) * item.quantity;
        }

        subtotal = Number(subtotal.toFixed(2));

        // ======================================================
        // VALIDATE AND CALCULATE COUPON DISCOUNT
        // ======================================================

        let appliedCoupon = null;
        let discountAmount = 0;

        if (
          couponCode !== undefined &&
          couponCode !== null &&
          couponCode !== ""
        ) {
          if (typeof couponCode !== "string") {
            throw new Error("INVALID_COUPON");
          }

          const normalizedCode = couponCode.trim().toUpperCase();

          appliedCoupon = await tx.coupon.findUnique({
            where: {
              code: normalizedCode,
            },
          });

          if (!appliedCoupon || !appliedCoupon.isActive) {
            throw new Error("INVALID_COUPON");
          }

          if (
            appliedCoupon.expiresAt &&
            appliedCoupon.expiresAt <= new Date()
          ) {
            throw new Error("COUPON_EXPIRED");
          }

          if (
            appliedCoupon.usageLimit !== null &&
            appliedCoupon.usageCount >= appliedCoupon.usageLimit
          ) {
            throw new Error("COUPON_LIMIT_REACHED");
          }

          if (
            appliedCoupon.minOrderAmount !== null &&
            subtotal < Number(appliedCoupon.minOrderAmount)
          ) {
            throw new Error("MINIMUM_ORDER_NOT_MET");
          }

          if (appliedCoupon.discountType === "PERCENTAGE") {
            discountAmount =
              subtotal * (Number(appliedCoupon.discountValue) / 100);

            if (appliedCoupon.maxDiscount !== null) {
              discountAmount = Math.min(
                discountAmount,
                Number(appliedCoupon.maxDiscount),
              );
            }
          } else {
            discountAmount = Number(appliedCoupon.discountValue);
          }

          discountAmount = Math.min(discountAmount, subtotal);
          discountAmount = Number(discountAmount.toFixed(2));
        }

        const totalAmount = Number((subtotal - discountAmount).toFixed(2));

        // ======================================================
        // CREATE ORDER
        // ======================================================

        const createdOrder = await tx.order.create({
          data: {
            userId: req.user.id,
            totalAmount,
            discountAmount,
            couponId: appliedCoupon ? appliedCoupon.id : null,
            couponCode: appliedCoupon ? appliedCoupon.code : null,

            shippingFullName: shippingAddress.fullName,
            shippingPhone: shippingAddress.phone,
            shippingStreet: shippingAddress.street,
            shippingCity: shippingAddress.city,
            shippingCountry: shippingAddress.country,
            shippingPostalCode: shippingAddress.postalCode,

            items: {
              create: cart.items.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                priceAtPurchase: item.product.price,
                productNameSnapshot: item.product.name,
              })),
            },
          },
          include: {
            items: true,
          },
        });

        // ======================================================
        // DEDUCT STOCK AND RECORD MOVEMENTS
        // ======================================================

        for (const item of cart.items) {
          const stockUpdate = await tx.product.updateMany({
            where: {
              id: item.productId,
              isActive: true,
              stockQuantity: {
                gte: item.quantity,
              },
            },
            data: {
              stockQuantity: {
                decrement: item.quantity,
              },
            },
          });

          if (stockUpdate.count !== 1) {
            throw new Error("INSUFFICIENT_STOCK");
          }

          // Read after the update so the history matches the real stock.
          const { stockQuantity: newQuantity } = await tx.product.findUnique({
            where: { id: item.productId },
            select: { stockQuantity: true },
          });
          const previousQuantity = newQuantity + item.quantity;

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              adminId: null,
              previousQuantity,
              newQuantity,
              changeAmount: -item.quantity,
              reason: `Order #${createdOrder.id} checkout`,
            },
          });
        }

        // ======================================================
        // INCREMENT COUPON USAGE
        // ======================================================

        if (appliedCoupon) {
          const couponUpdate = await tx.coupon.updateMany({
            where: {
              id: appliedCoupon.id,
              isActive: true,
              OR: [
                { usageLimit: null },
                { usageCount: { lt: appliedCoupon.usageLimit ?? 0 } },
              ],
              AND: [
                {
                  OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
                },
              ],
            },
            data: {
              usageCount: {
                increment: 1,
              },
            },
          });

          if (couponUpdate.count !== 1) {
            throw new Error("COUPON_NO_LONGER_AVAILABLE");
          }
        }

        // ======================================================
        // CLEAR CART
        // ======================================================

        // Fails if another request already checked out this cart.
        const removed = await tx.cartItem.deleteMany({
          where: {
            id: { in: cart.items.map((item) => item.id) },
          },
        });

        if (removed.count !== cart.items.length) {
          throw new Error("CART_CHANGED");
        }

        return createdOrder;
      },
      { timeout: 15000 },
    );

    return res.status(201).json({
      message: "Order created successfully",
      order,
      pricing: {
        subtotal: Number(
          order.items
            .reduce(
              (sum, item) => sum + Number(item.priceAtPurchase) * item.quantity,
              0,
            )
            .toFixed(2),
        ),
        discountAmount: Number(order.discountAmount),
        totalAmount: Number(order.totalAmount),
      },
    });
  } catch (error) {
    console.error("Checkout error:", error);

    const errors = {
      CART_EMPTY: [400, "Your cart is empty"],
      PRODUCT_UNAVAILABLE: [400, "One or more products are unavailable"],
      INSUFFICIENT_STOCK: [400, "Insufficient stock for one or more products"],
      INVALID_COUPON: [400, "Invalid or inactive coupon"],
      COUPON_EXPIRED: [400, "This coupon has expired"],
      COUPON_LIMIT_REACHED: [400, "This coupon has reached its usage limit"],
      MINIMUM_ORDER_NOT_MET: [400, "Minimum order amount not reached"],
      COUPON_NO_LONGER_AVAILABLE: [400, "This coupon is no longer available"],
      CART_CHANGED: [409, "Your cart changed. Please check it and try again."],
    };

    if (errors[error.message]) {
      const [status, message] = errors[error.message];

      return res.status(status).json({ message });
    }

    return res.status(500).json({
      message: "Checkout failed",
    });
  }
};

// ============================================================
// GET /api/orders
// Customer: Get own orders
// ============================================================

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        items: true,
        payments: true,
        coupon: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      total: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      message: "Failed to retrieve orders",
    });
  }
};

// ============================================================
// GET /api/orders/:id
// Customer: Get own order details
// ============================================================

exports.getOrderById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId < 1) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: req.user.id,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        payments: true,
        coupon: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({ order });
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      message: "Failed to retrieve order",
    });
  }
};

// ============================================================
// GET /api/orders/admin/all
// ADMIN: Get all orders
// ============================================================

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
        payments: true,
        coupon: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      total: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      message: "Failed to retrieve orders",
    });
  }
};

// ============================================================
// Helper: Restore stock when an order is cancelled
// ============================================================

const restoreOrderStock = async (tx, order) => {
  for (const item of order.items) {
    const product = await tx.product.findUnique({
      where: {
        id: item.productId,
      },
      select: {
        stockQuantity: true,
      },
    });

    if (!product) {
      throw new Error("PRODUCT_NOT_FOUND");
    }

    const { stockQuantity: newQuantity } = await tx.product.update({
      where: {
        id: item.productId,
      },
      data: {
        stockQuantity: {
          increment: item.quantity,
        },
      },
      select: {
        stockQuantity: true,
      },
    });
    const previousQuantity = newQuantity - item.quantity;

    await tx.stockMovement.create({
      data: {
        productId: item.productId,
        adminId: null,
        previousQuantity,
        newQuantity,
        changeAmount: item.quantity,
        reason: `Order #${order.id} cancellation - stock restored`,
      },
    });
  }

  // Give the coupon use back.
  if (order.couponId) {
    await tx.coupon.updateMany({
      where: { id: order.couponId, usageCount: { gt: 0 } },
      data: { usageCount: { decrement: 1 } },
    });
  }
};

// Also used by the payment controller for refunds.
exports.restoreOrderStock = restoreOrderStock;

// ============================================================
// PATCH /api/orders/:id/status
// ADMIN: Update order status
// ============================================================

exports.updateOrderStatus = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body || {};

    const allowedStatuses = [
      "PENDING",
      "PAID",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!Number.isInteger(orderId) || orderId < 1) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
        allowedStatuses,
      });
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
        },
      });

      if (!existingOrder) {
        throw new Error("ORDER_NOT_FOUND");
      }

      const transitions = {
        PENDING: ["PAID", "CANCELLED"],
        PAID: ["SHIPPED"],
        SHIPPED: ["DELIVERED"],
        DELIVERED: [],
        CANCELLED: [],
      };

      if (!transitions[existingOrder.status].includes(status)) {
        throw new Error("INVALID_STATUS_TRANSITION");
      }

      const updateData = {
        status,
      };

      if (status === "SHIPPED") {
        updateData.shippedAt = new Date();
      }

      if (status === "DELIVERED") {
        updateData.deliveredAt = new Date();
      }

      const updateResult = await tx.order.updateMany({
        where: {
          id: orderId,
          status: existingOrder.status,
        },
        data: updateData,
      });

      if (updateResult.count !== 1) {
        throw new Error("ORDER_STATUS_CONFLICT");
      }

      if (status === "CANCELLED") {
        await restoreOrderStock(tx, existingOrder);
      }

      return tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
          payments: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    });

    return res.status(200).json({
      message: "Order status updated successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    if (error.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (error.message === "INVALID_STATUS_TRANSITION") {
      return res.status(400).json({
        message: "This order status transition is not allowed",
      });
    }

    if (error.message === "ORDER_STATUS_CONFLICT") {
      return res.status(409).json({
        message: "Order status changed by another request. Please retry.",
      });
    }

    if (error.message === "PRODUCT_NOT_FOUND") {
      return res.status(400).json({
        message: "A product belonging to this order no longer exists",
      });
    }

    return res.status(500).json({
      message: "Failed to update order status",
    });
  }
};

// ============================================================
// PATCH /api/orders/:id/cancel
// Customer: Cancel own pending order
// ============================================================

exports.cancelMyOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId < 1) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.order.findFirst({
        where: {
          id: orderId,
          userId: req.user.id,
        },
        include: {
          items: true,
        },
      });

      if (!existingOrder) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (existingOrder.status !== "PENDING") {
        throw new Error("ORDER_CANNOT_BE_CANCELLED");
      }

      const updateResult = await tx.order.updateMany({
        where: {
          id: orderId,
          userId: req.user.id,
          status: "PENDING",
        },
        data: {
          status: "CANCELLED",
        },
      });

      if (updateResult.count !== 1) {
        throw new Error("ORDER_STATUS_CONFLICT");
      }

      await restoreOrderStock(tx, existingOrder);

      return tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
          payments: true,
        },
      });
    });

    return res.status(200).json({
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    if (error.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (error.message === "ORDER_CANNOT_BE_CANCELLED") {
      return res.status(400).json({
        message: "Only pending orders can be cancelled",
      });
    }

    if (error.message === "ORDER_STATUS_CONFLICT") {
      return res.status(409).json({
        message: "Order status changed. Please try again.",
      });
    }

    if (error.message === "PRODUCT_NOT_FOUND") {
      return res.status(400).json({
        message: "A product belonging to this order no longer exists",
      });
    }

    return res.status(500).json({
      message: "Failed to cancel order",
    });
  }
};
