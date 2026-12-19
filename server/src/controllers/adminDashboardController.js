const prisma = require("../config/prisma");

const VALID_ORDER_STATUSES = ["PAID", "SHIPPED", "DELIVERED"];

const money = (value) => Number(value || 0);

const startOfDay = (date) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

const getMonthLabel = (date) =>
  date.toLocaleDateString("en-US", { month: "short", year: "numeric" });

const getDayLabel = (date) =>
  date.toLocaleDateString("en-US", { day: "numeric", month: "short" });

exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();

    const today = startOfDay(now);

    const startOfWeek = new Date(today);
    const weekday = startOfWeek.getDay();
    startOfWeek.setDate(
      startOfWeek.getDate() - (weekday === 0 ? 6 : weekday - 1),
    );

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfPreviousMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1,
    );

    const startOfYearRange = new Date(
      now.getFullYear(),
      now.getMonth() - 11,
      1,
    );

    const startOfDailyRange = new Date(today);
    startOfDailyRange.setDate(startOfDailyRange.getDate() - 29);

    const validOrdersWhere = {
      status: { in: VALID_ORDER_STATUSES },
    };

    // --------------------------------------------------------
    // MAIN DATABASE QUERIES
    // --------------------------------------------------------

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
      totalRevenue,
      revenueToday,
      revenueThisWeek,
      revenueThisMonth,
      revenuePreviousMonth,
      ordersToday,
      ordersThisMonth,
      newCustomersToday,
      newCustomersThisMonth,
      totalDiscounts,
      recentOrders,
      bestSellingGroups,
      topCustomerGroups,
      paymentsForCharts,
      dailyOrders,
      orderStatusGroups,
      categorySalesGroups,
      lowStockProducts,
      productsSoldAggregate,
      validOrderAggregate,
      customersForChart,
    ] = await Promise.all([
      prisma.user.count(),

      prisma.user.count({ where: { role: "CUSTOMER" } }),

      prisma.product.count(),

      prisma.product.count({ where: { isActive: true } }),

      prisma.category.count(),

      prisma.order.count(),

      prisma.order.count({ where: { status: "PENDING" } }),

      prisma.order.count({
        where: validOrdersWhere,
      }),

      prisma.payment.count(),

      prisma.payment.count({
        where: { status: "SUCCEEDED" },
      }),

      prisma.payment.aggregate({
        where: { status: "SUCCEEDED" },
        _sum: { amount: true },
      }),

      prisma.payment.aggregate({
        where: {
          status: "SUCCEEDED",
          createdAt: { gte: today },
        },
        _sum: { amount: true },
      }),

      prisma.payment.aggregate({
        where: {
          status: "SUCCEEDED",
          createdAt: { gte: startOfWeek },
        },
        _sum: { amount: true },
      }),

      prisma.payment.aggregate({
        where: {
          status: "SUCCEEDED",
          createdAt: { gte: startOfMonth },
        },
        _sum: { amount: true },
      }),

      prisma.payment.aggregate({
        where: {
          status: "SUCCEEDED",
          createdAt: {
            gte: startOfPreviousMonth,
            lt: startOfMonth,
          },
        },
        _sum: { amount: true },
      }),

      prisma.order.count({
        where: { createdAt: { gte: today } },
      }),

      prisma.order.count({
        where: { createdAt: { gte: startOfMonth } },
      }),

      prisma.user.count({
        where: {
          role: "CUSTOMER",
          createdAt: { gte: today },
        },
      }),

      prisma.user.count({
        where: {
          role: "CUSTOMER",
          createdAt: { gte: startOfMonth },
        },
      }),

      prisma.order.aggregate({
        where: validOrdersWhere,
        _sum: { discountAmount: true },
      }),

      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          items: true,
          payments: true,
        },
      }),

      // Best-selling products: only valid orders
      prisma.orderItem.groupBy({
        by: ["productId"],
        where: {
          order: validOrdersWhere,
        },
        _sum: { quantity: true },
        orderBy: {
          _sum: { quantity: "desc" },
        },
        take: 10,
      }),

      // Top customers: only valid orders
      prisma.order.groupBy({
        by: ["userId"],
        where: validOrdersWhere,
        _sum: { totalAmount: true },
        _count: { id: true },
        orderBy: {
          _sum: { totalAmount: "desc" },
        },
        take: 5,
      }),

      // Successful payments used to build charts
      prisma.payment.findMany({
        where: {
          status: "SUCCEEDED",
          createdAt: { gte: startOfYearRange },
        },
        select: {
          amount: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),

      // Orders created in the last 30 days
      prisma.order.findMany({
        where: {
          createdAt: { gte: startOfDailyRange },
        },
        select: {
          createdAt: true,
        },
      }),

      // Distribution of all order statuses
      prisma.order.groupBy({
        by: ["status"],
        _count: { id: true },
      }),

      // Sales grouped by product, then category
      prisma.orderItem.groupBy({
        by: ["productId"],
        where: {
          order: validOrdersWhere,
        },
        _sum: { quantity: true },
      }),

      // Low stock: active products with 5 or fewer units
      prisma.product.findMany({
        where: {
          isActive: true,
          stockQuantity: { lte: 5 },
        },
        select: {
          id: true,
          name: true,
          stockQuantity: true,
          price: true,
          imageUrl: true,
        },
        orderBy: { stockQuantity: "asc" },
        take: 10,
      }),

      // Total units sold
      prisma.orderItem.aggregate({
        where: {
          order: validOrdersWhere,
        },
        _sum: { quantity: true },
      }),

      // Average order value
      prisma.order.aggregate({
        where: validOrdersWhere,
        _sum: { totalAmount: true },
        _count: { id: true },
      }),

      // New customer registrations over the chart period
      prisma.user.findMany({
        where: {
          role: "CUSTOMER",
          createdAt: { gte: startOfYearRange },
        },
        select: { createdAt: true },
      }),
    ]);

    // --------------------------------------------------------
    // PRODUCT DETAILS
    // --------------------------------------------------------

    const bestSellerIds = bestSellingGroups.map((item) => item.productId);

    const categoryProductIds = categorySalesGroups.map(
      (item) => item.productId,
    );

    const allProductIds = [
      ...new Set([...bestSellerIds, ...categoryProductIds]),
    ];

    const productDetails = await prisma.product.findMany({
      where: { id: { in: allProductIds } },
      select: {
        id: true,
        name: true,
        price: true,
        imageUrl: true,
        stockQuantity: true,
        category: {
          select: { id: true, name: true },
        },
      },
    });

    const productMap = new Map(
      productDetails.map((product) => [product.id, product]),
    );

    const bestSellers = bestSellingGroups
      .map((item) => ({
        product: productMap.get(item.productId) || null,
        totalSold: item._sum.quantity || 0,
      }))
      .filter((item) => item.product);

    // --------------------------------------------------------
    // TOP CUSTOMERS
    // --------------------------------------------------------

    const customerIds = topCustomerGroups.map((item) => item.userId);

    const customerDetails = await prisma.user.findMany({
      where: { id: { in: customerIds } },
      select: { id: true, name: true, email: true },
    });

    const customerMap = new Map(
      customerDetails.map((customer) => [customer.id, customer]),
    );

    const topCustomers = topCustomerGroups
      .map((item) => ({
        customer: customerMap.get(item.userId) || null,
        totalSpent: money(item._sum.totalAmount),
        totalOrders: item._count.id,
      }))
      .filter((item) => item.customer);

    // --------------------------------------------------------
    // MONTHLY REVENUE: LAST 12 MONTHS
    // --------------------------------------------------------

    const monthlyRevenueMap = new Map();

    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);

      const key = `${date.getFullYear()}-${date.getMonth()}`;

      monthlyRevenueMap.set(key, {
        month: getMonthLabel(date),
        revenue: 0,
      });
    }

    for (const payment of paymentsForCharts) {
      const date = new Date(payment.createdAt);
      const key = `${date.getFullYear()}-${date.getMonth()}`;

      if (monthlyRevenueMap.has(key)) {
        monthlyRevenueMap.get(key).revenue += money(payment.amount);
      }
    }

    const monthlyRevenue = Array.from(monthlyRevenueMap.values()).map(
      (item) => ({
        ...item,
        revenue: Number(item.revenue.toFixed(2)),
      }),
    );

    // --------------------------------------------------------
    // DAILY ORDERS: LAST 30 DAYS
    // --------------------------------------------------------

    const dailyOrdersMap = new Map();

    for (let i = 0; i < 30; i++) {
      const date = new Date(startOfDailyRange);
      date.setDate(date.getDate() + i);

      const key = date.toISOString().slice(0, 10);

      dailyOrdersMap.set(key, {
        date: getDayLabel(date),
        orders: 0,
      });
    }

    for (const order of dailyOrders) {
      const key = startOfDay(order.createdAt).toISOString().slice(0, 10);

      if (dailyOrdersMap.has(key)) {
        dailyOrdersMap.get(key).orders += 1;
      }
    }

    const dailyOrdersData = Array.from(dailyOrdersMap.values());

    // --------------------------------------------------------
    // CATEGORY PERFORMANCE
    // --------------------------------------------------------

    const categoryMap = new Map();

    for (const item of categorySalesGroups) {
      const product = productMap.get(item.productId);

      if (!product?.category) continue;

      const categoryId = product.category.id;

      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          category: product.category.name,
          productsSold: 0,
        });
      }

      categoryMap.get(categoryId).productsSold += item._sum.quantity || 0;
    }

    const categoryPerformance = Array.from(categoryMap.values()).sort(
      (a, b) => b.productsSold - a.productsSold,
    );

    // --------------------------------------------------------
    // CUSTOMER GROWTH: LAST 12 MONTHS
    // --------------------------------------------------------

    const customerGrowthMap = new Map();

    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);

      const key = `${date.getFullYear()}-${date.getMonth()}`;

      customerGrowthMap.set(key, {
        month: getMonthLabel(date),
        customers: 0,
      });
    }

    for (const customer of customersForChart) {
      const date = new Date(customer.createdAt);
      const key = `${date.getFullYear()}-${date.getMonth()}`;

      if (customerGrowthMap.has(key)) {
        customerGrowthMap.get(key).customers += 1;
      }
    }

    const customerGrowth = Array.from(customerGrowthMap.values());

    // --------------------------------------------------------
    // ORDER STATUS DISTRIBUTION
    // --------------------------------------------------------

    const orderStatusDistribution = orderStatusGroups.map((item) => ({
      status: item.status,
      count: item._count.id,
    }));

    // --------------------------------------------------------
    // EXTRA METRICS
    // --------------------------------------------------------

    const totalValidOrders = validOrderAggregate._count.id || 0;

    const averageOrderValue = totalValidOrders
      ? money(validOrderAggregate._sum.totalAmount) / totalValidOrders
      : 0;

    const previousMonthRevenue = money(revenuePreviousMonth._sum.amount);

    const currentMonthRevenue = money(revenueThisMonth._sum.amount);

    const revenueChangePercentage = previousMonthRevenue
      ? ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) *
        100
      : null;

    // --------------------------------------------------------
    // RESPONSE
    // --------------------------------------------------------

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
          sold: productsSoldAggregate._sum.quantity || 0,
          lowStock: lowStockProducts.length,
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
          averageOrderValue: Number(averageOrderValue.toFixed(2)),
        },

        payments: {
          total: totalPayments,
          successful: successfulPayments,
        },

        revenue: {
          total: money(totalRevenue._sum.amount),
          currency: "USD",
        },

        sales: {
          revenueToday: money(revenueToday._sum.amount),
          revenueThisWeek: money(revenueThisWeek._sum.amount),
          revenueThisMonth: currentMonthRevenue,
          revenuePreviousMonth: previousMonthRevenue,
          revenueChangePercentage:
            revenueChangePercentage === null
              ? null
              : Number(revenueChangePercentage.toFixed(2)),
          currency: "USD",
        },

        discounts: {
          totalGiven: money(totalDiscounts._sum.discountAmount),
        },
      },

      recentOrders,
      bestSellingProducts: bestSellers,
      topCustomers,
      analytics: {
        monthlyRevenue,
        dailyOrders: dailyOrdersData,
        orderStatusDistribution,
        categoryPerformance,
        customerGrowth,
        lowStockProducts,
      },
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      message: "Could not retrieve dashboard statistics",
    });
  }
};
