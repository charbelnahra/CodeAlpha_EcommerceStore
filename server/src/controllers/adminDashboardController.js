const prisma = require("../config/prisma");

// Get admin dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    // ==========================================
    // DATE CALCULATIONS
    // ==========================================

    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();

    startOfWeek.setDate(startOfWeek.getDate() - (day === 0 ? 6 : day - 1));
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // ==========================================
    // DASHBOARD QUERIES
    // ==========================================

    const [
      totalUsers,
      totalCustomers,
      totalProducts,
      activeProducts,
      totalCategories,
      totalOrders,
      pendingOrders,
      paidOrders,
      totalPayments,
      successfulPayments,
      revenue,
      recentOrders,
      bestSellingProducts,
      revenueToday,
      revenueThisWeek,
      revenueThisMonth,
      ordersToday,
      ordersThisMonth,
      totalDiscounts,
      newCustomersToday,
      newCustomersThisMonth,
      topCustomers,
    ] = await Promise.all([
      // USERS
      prisma.user.count(),

      prisma.user.count({
        where: { role: "CUSTOMER" },
      }),

      // PRODUCTS
      prisma.product.count(),

      prisma.product.count({
        where: { isActive: true },
      }),

      // CATEGORIES
      prisma.category.count(),

      // ORDERS
      prisma.order.count(),

      prisma.order.count({
        where: { status: "PENDING" },
      }),

      prisma.order.count({
        where: {
          status: {
            in: ["PAID", "SHIPPED", "DELIVERED"],
          },
        },
      }),

      // PAYMENTS
      prisma.payment.count(),

      prisma.payment.count({
        where: { status: "SUCCEEDED" },
      }),

      // TOTAL REVENUE
      prisma.payment.aggregate({
        where: { status: "SUCCEEDED" },
        _sum: { amount: true },
      }),

      // LATEST 5 ORDERS
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          items: true,
          payments: true,
        },
      }),

      // BEST-SELLING PRODUCTS
      prisma.orderItem.groupBy({
        by: ["productId"],
        _sum: {
          quantity: true,
        },
        orderBy: {
          _sum: {
            quantity: "desc",
          },
        },
        take: 5,
      }),

      // REVENUE TODAY
      prisma.payment.aggregate({
        where: {
          status: "SUCCEEDED",
          createdAt: { gte: startOfToday },
        },
        _sum: { amount: true },
      }),

      // REVENUE THIS WEEK
      prisma.payment.aggregate({
        where: {
          status: "SUCCEEDED",
          createdAt: { gte: startOfWeek },
        },
        _sum: { amount: true },
      }),

      // REVENUE THIS MONTH
      prisma.payment.aggregate({
        where: {
          status: "SUCCEEDED",
          createdAt: { gte: startOfMonth },
        },
        _sum: { amount: true },
      }),

      // ORDERS TODAY
      prisma.order.count({
        where: {
          createdAt: { gte: startOfToday },
        },
      }),

      // ORDERS THIS MONTH
      prisma.order.count({
        where: {
          createdAt: { gte: startOfMonth },
        },
      }),

      // TOTAL COUPON DISCOUNTS
      prisma.order.aggregate({
        _sum: { discountAmount: true },
      }),

      // NEW CUSTOMERS TODAY
      prisma.user.count({
        where: {
          role: "CUSTOMER",
          createdAt: { gte: startOfToday },
        },
      }),

      // NEW CUSTOMERS THIS MONTH
      prisma.user.count({
        where: {
          role: "CUSTOMER",
          createdAt: { gte: startOfMonth },
        },
      }),

      // TOP 5 CUSTOMERS BY SPENDING
      prisma.order.groupBy({
        by: ["userId"],
        where: {
          status: {
            in: ["PAID", "SHIPPED", "DELIVERED"],
          },
        },
        _sum: {
          totalAmount: true,
        },
        _count: {
          id: true,
        },
        orderBy: {
          _sum: {
            totalAmount: "desc",
          },
        },
        take: 5,
      }),
    ]);

    // ==========================================
    // BEST-SELLING PRODUCT DETAILS
    // ==========================================

    const productIds = bestSellingProducts.map((item) => item.productId);

    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
      },
      select: {
        id: true,
        name: true,
        price: true,
        imageUrl: true,
        stockQuantity: true,
      },
    });

    const bestSellers = bestSellingProducts
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);

        return {
          product,
          totalSold: item._sum.quantity,
        };
      })
      .filter((item) => item.product !== null);

    // ==========================================
    // TOP CUSTOMER DETAILS
    // ==========================================

    const customerIds = topCustomers.map((item) => item.userId);

    const customerDetails = await prisma.user.findMany({
      where: {
        id: { in: customerIds },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    const topCustomersData = topCustomers.map((item) => ({
      customer: customerDetails.find((customer) => customer.id === item.userId),
      totalSpent: Number(item._sum.totalAmount || 0),
      totalOrders: item._count.id,
    }));

    // ==========================================
    // FINAL RESPONSE
    // ==========================================

    return res.status(200).json({
      message: "Dashboard statistics retrieved successfully",

      statistics: {
        users: {
          total: totalUsers,
          customers: totalCustomers,
        },

        customers: {
          total: totalCustomers,
          newToday: newCustomersToday,
          newThisMonth: newCustomersThisMonth,
        },

        products: {
          total: totalProducts,
          active: activeProducts,
        },

        categories: {
          total: totalCategories,
        },

        orders: {
          total: totalOrders,
          pending: pendingOrders,
          paidOrFulfilled: paidOrders,
          today: ordersToday,
          thisMonth: ordersThisMonth,
        },

        payments: {
          total: totalPayments,
          successful: successfulPayments,
        },

        revenue: {
          total: Number(revenue._sum.amount || 0),
          currency: "USD",
        },

        sales: {
          revenueToday: Number(revenueToday._sum.amount || 0),
          revenueThisWeek: Number(revenueThisWeek._sum.amount || 0),
          revenueThisMonth: Number(revenueThisMonth._sum.amount || 0),
          currency: "USD",
        },

        discounts: {
          totalGiven: Number(totalDiscounts._sum.discountAmount || 0),
        },
      },

      recentOrders,
      bestSellingProducts: bestSellers,
      topCustomers: topCustomersData,
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      message: "Could not retrieve dashboard statistics",
    });
  }
};
