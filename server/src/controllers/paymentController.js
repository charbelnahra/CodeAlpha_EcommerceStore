const prisma = require("../config/prisma");
const { restoreOrderStock } = require("./orderController");

// Create a payment for an order
exports.createPayment = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);
    const { provider } = req.body || {};

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    if (
      typeof provider !== "string" ||
      !provider.trim() ||
      provider.trim().length > 50
    ) {
      return res.status(400).json({
        message: "A valid payment provider is required",
      });
    }

    const payment = await prisma.$transaction(
      async (tx) => {
        const order = await tx.order.findFirst({
          where: {
            id: orderId,
            userId: req.user.id,
          },
        });

        if (!order) {
          const error = new Error("ORDER_NOT_FOUND");
          throw error;
        }

        if (order.status !== "PENDING") {
          const error = new Error("ORDER_NOT_PAYABLE");
          throw error;
        }

        const existingPayment = await tx.payment.findFirst({
          where: {
            orderId,
            status: {
              in: ["PENDING", "SUCCEEDED"],
            },
          },
        });

        if (existingPayment) {
          const error = new Error("PAYMENT_ALREADY_EXISTS");
          throw error;
        }

        return tx.payment.create({
          data: {
            orderId,
            provider: provider.trim(),
            amount: order.totalAmount,
            status: "PENDING",
          },
        });
      },
      {
        isolationLevel: "Serializable",
      },
    );

    return res.status(201).json({
      message: "Payment created successfully",
      payment,
    });
  } catch (error) {
    if (error.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({ message: "Order not found" });
    }

    if (error.message === "ORDER_NOT_PAYABLE") {
      return res.status(400).json({
        message: "This order is not awaiting payment",
      });
    }

    if (error.message === "PAYMENT_ALREADY_EXISTS") {
      return res.status(409).json({
        message: "A pending or successful payment already exists",
      });
    }

    if (error.code === "P2034") {
      return res.status(409).json({
        message: "Payment conflict. Please try again.",
      });
    }

    console.error("Create payment error:", error);

    return res.status(500).json({
      message: "Failed to create payment",
    });
  }
};

// Get payment details
exports.getPaymentById = async (req, res) => {
  try {
    const paymentId = Number(req.params.id);

    if (!Number.isInteger(paymentId) || paymentId <= 0) {
      return res.status(400).json({
        message: "Invalid payment ID",
      });
    }

    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        order: {
          userId: req.user.id,
        },
      },
      include: {
        order: true,
      },
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    res.status(200).json({
      payment,
    });
  } catch (error) {
    console.error("Get payment error:", error);

    res.status(500).json({
      message: "Failed to retrieve payment",
    });
  }
};

// Get all payments belonging to the logged-in user
exports.getMyPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      where: {
        order: {
          userId: req.user.id,
        },
      },
      include: {
        order: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      total: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get my payments error:", error);

    res.status(500).json({
      message: "Failed to retrieve payments",
    });
  }
};

// Admin: Get all payments
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            items: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      total: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get all payments error:", error);

    res.status(500).json({
      message: "Failed to retrieve payments",
    });
  }
};

// Admin: Update payment status
exports.updatePaymentStatus = async (req, res) => {
  try {
    const paymentId = Number(req.params.id);
    const { status } = req.body || {};

    const allowedStatuses = ["SUCCEEDED", "FAILED", "REFUNDED"];

    if (!Number.isInteger(paymentId) || paymentId <= 0) {
      return res.status(400).json({
        message: "Invalid payment ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid payment status",
        allowedStatuses,
      });
    }

    const updatedPayment = await prisma.$transaction(
      async (tx) => {
        const payment = await tx.payment.findUnique({
          where: { id: paymentId },
          include: { order: { include: { items: true } } },
        });

        if (!payment) {
          throw new Error("PAYMENT_NOT_FOUND");
        }

        const validTransitions = {
          PENDING: ["SUCCEEDED", "FAILED"],
          FAILED: ["SUCCEEDED"],
          SUCCEEDED: ["REFUNDED"],
          REFUNDED: [],
        };

        if (!validTransitions[payment.status]?.includes(status)) {
          throw new Error("INVALID_PAYMENT_TRANSITION");
        }

        if (
          status === "SUCCEEDED" &&
          payment.provider !== "CASH_ON_DELIVERY" &&
          payment.order.status !== "PENDING"
        ) {
          throw new Error("ORDER_NOT_PAYABLE");
        }

        if (status === "SUCCEEDED" && payment.provider !== "CASH_ON_DELIVERY") {
          const orderUpdate = await tx.order.updateMany({
            where: {
              id: payment.orderId,
              status: "PENDING",
            },
            data: {
              status: "PAID",
            },
          });

          if (orderUpdate.count !== 1) {
            throw new Error("ORDER_STATUS_CONFLICT");
          }
        }
        // Only update if no other request changed the payment first.
        const paymentUpdate = await tx.payment.updateMany({
          where: { id: paymentId, status: payment.status },
          data: { status },
        });

        if (paymentUpdate.count !== 1) {
          throw new Error("PAYMENT_STATUS_CONFLICT");
        }

        // A refund before shipping cancels the order and returns the stock.
        if (status === "REFUNDED" && payment.order.status === "PAID") {
          const cancelled = await tx.order.updateMany({
            where: { id: payment.orderId, status: "PAID" },
            data: { status: "CANCELLED" },
          });

          if (cancelled.count !== 1) {
            throw new Error("PAYMENT_STATUS_CONFLICT");
          }

          await restoreOrderStock(tx, payment.order);
        }

        return tx.payment.findUnique({ where: { id: paymentId } });
      },
      { timeout: 15000 },
    );

    return res.status(200).json({
      message: "Payment status updated successfully",
      payment: updatedPayment,
    });
  } catch (error) {
    if (error.message === "PAYMENT_NOT_FOUND") {
      return res.status(404).json({ message: "Payment not found" });
    }

    if (error.message === "INVALID_PAYMENT_TRANSITION") {
      return res.status(400).json({
        message: "Invalid payment status transition",
      });
    }

    if (
      error.message === "ORDER_NOT_PAYABLE" ||
      error.message === "ORDER_STATUS_CONFLICT"
    ) {
      return res.status(409).json({
        message: "The order cannot be marked as paid",
      });
    }

    if (error.message === "PAYMENT_STATUS_CONFLICT") {
      return res.status(409).json({
        message: "Payment or order changed. Please try again.",
      });
    }

    console.error("Update payment status error:", error);

    return res.status(500).json({
      message: "Failed to update payment status",
    });
  }
};
