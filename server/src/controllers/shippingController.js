const prisma = require("../config/prisma");

// ============================================================
// ADMIN: UPDATE SHIPPING INFORMATION
// PATCH /api/shipping/:orderId
// ============================================================

exports.updateShipping = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);

    const { shippingCarrier, trackingNumber, estimatedDelivery } =
      req.body || {};

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    if (
      shippingCarrier !== undefined &&
      (typeof shippingCarrier !== "string" || !shippingCarrier.trim())
    ) {
      return res.status(400).json({
        message: "Shipping carrier must be a non-empty string",
      });
    }

    if (
      trackingNumber !== undefined &&
      (typeof trackingNumber !== "string" || !trackingNumber.trim())
    ) {
      return res.status(400).json({
        message: "Tracking number must be a non-empty string",
      });
    }

    let parsedEstimatedDelivery;

    if (estimatedDelivery !== undefined) {
      if (estimatedDelivery === null) {
        parsedEstimatedDelivery = null;
      } else {
        parsedEstimatedDelivery = new Date(estimatedDelivery);

        if (Number.isNaN(parsedEstimatedDelivery.getTime())) {
          return res.status(400).json({
            message: "Invalid estimated delivery date",
          });
        }
      }
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.status === "CANCELLED") {
      return res.status(400).json({
        message: "Cannot update shipping for a cancelled order",
      });
    }

    if (order.status === "PENDING") {
      return res.status(400).json({
        message: "Order must be paid before shipping information is assigned",
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        ...(shippingCarrier !== undefined && {
          shippingCarrier: shippingCarrier.trim(),
        }),
        ...(trackingNumber !== undefined && {
          trackingNumber: trackingNumber.trim(),
        }),
        ...(estimatedDelivery !== undefined && {
          estimatedDelivery: parsedEstimatedDelivery,
        }),
      },
      select: {
        id: true,
        status: true,
        shippingCarrier: true,
        trackingNumber: true,
        estimatedDelivery: true,
        shippedAt: true,
        deliveredAt: true,
      },
    });

    return res.status(200).json({
      message: "Shipping information updated successfully",
      shipment: updatedOrder,
    });
  } catch (error) {
    console.error("Update shipping error:", error);

    return res.status(500).json({
      message: "Could not update shipping information",
    });
  }
};

// ============================================================
// CUSTOMER: GET MY ORDER TRACKING
// GET /api/shipping/my-orders/:orderId
// ============================================================

exports.getMyShipment = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: req.user.id,
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        shippingCarrier: true,
        trackingNumber: true,
        estimatedDelivery: true,
        shippedAt: true,
        deliveredAt: true,
        shippingFullName: true,
        shippingStreet: true,
        shippingCity: true,
        shippingCountry: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({
      message: "Shipment details retrieved successfully",
      shipment: order,
    });
  } catch (error) {
    console.error("Get customer shipment error:", error);

    return res.status(500).json({
      message: "Could not retrieve shipment details",
    });
  }
};

// ============================================================
// ADMIN: GET ANY ORDER TRACKING
// GET /api/shipping/admin/:orderId
// ============================================================

exports.getShipmentByOrderId = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({
      message: "Shipment details retrieved successfully",
      shipment: order,
    });
  } catch (error) {
    console.error("Get admin shipment error:", error);

    return res.status(500).json({
      message: "Could not retrieve shipment details",
    });
  }
};

// ============================================================
// CUSTOMER: GET ALL MY SHIPMENTS
// GET /api/shipping/my-orders
// ============================================================

exports.getMyShipments = async (req, res) => {
  try {
    const shipments = await prisma.order.findMany({
      where: {
        userId: req.user.id,
        status: {
          in: ["PAID", "SHIPPED", "DELIVERED"],
        },
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        shippingCarrier: true,
        trackingNumber: true,
        estimatedDelivery: true,
        shippedAt: true,
        deliveredAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      total: shipments.length,
      shipments,
    });
  } catch (error) {
    console.error("Get customer shipments error:", error);

    return res.status(500).json({
      message: "Could not retrieve shipments",
    });
  }
};
