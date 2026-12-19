const prisma = require("../config/prisma");

// ============================================================
// GET /api/users/admin/all
// ADMIN: Get all customers
// ============================================================

exports.getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,

        orders: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    const customers = users.map((user) => {
      const completedOrders = user.orders.filter((order) =>
        ["PAID", "SHIPPED", "DELIVERED"].includes(order.status),
      );

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,

        totalOrders: user.orders.length,

        pendingOrders: user.orders.filter((order) => order.status === "PENDING")
          .length,

        completedOrders: completedOrders.length,

        totalSpent: Number(
          completedOrders
            .reduce((sum, order) => sum + Number(order.totalAmount), 0)
            .toFixed(2),
        ),

        orders: user.orders,
      };
    });

    return res.status(200).json({
      total: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      message: "Failed to retrieve customers",
    });
  }
};

// ============================================================
// GET /api/users/admin/:id
// ADMIN: Get customer details
// ============================================================

exports.getUserById = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,

        orders: {
          include: {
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
        },

        addresses: true,
        _count: {
          select: {
            reviews: true,
            wishlistItems: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    const completedOrders = user.orders.filter((order) =>
      ["PAID", "SHIPPED", "DELIVERED"].includes(order.status),
    );

    const customer = {
      ...user,
      statistics: {
        totalOrders: user.orders.length,
        pendingOrders: user.orders.filter((order) => order.status === "PENDING")
          .length,
        completedOrders: completedOrders.length,
        totalSpent: Number(
          completedOrders
            .reduce((sum, order) => sum + Number(order.totalAmount), 0)
            .toFixed(2),
        ),
      },
    };

    return res.status(200).json({ customer });
  } catch (error) {
    console.error("Get user by ID error:", error);

    return res.status(500).json({
      message: "Failed to retrieve customer",
    });
  }
};
