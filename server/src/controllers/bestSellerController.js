const prisma = require("../config/prisma");

// GET /api/best-sellers
// Return products ranked by units sold in paid orders.
exports.getBestSellers = async (req, res) => {
  try {
    const sales = await prisma.orderItem.groupBy({
      by: ["productId"],
      where: {
        order: {
          is: {
            status: {
              in: ["PAID", "SHIPPED", "DELIVERED"],
            },
          },
        },
      },
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: "desc",
        },
      },
      take: 50,
    });

    if (sales.length === 0) {
      return res.json({
        products: [],
        total: 0,
      });
    }

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: sales.map((item) => item.productId),
        },
        isActive: true,
      },
      include: {
        category: true,
        images: {
          orderBy: {
            position: "asc",
          },
        },
      },
    });

    // Preserve the sales ranking from the groupBy result.
    const productMap = new Map(
      products.map((product) => [product.id, product]),
    );

    const rankedProducts = sales
      .map((sale) => {
        const product = productMap.get(sale.productId);

        if (!product) return null;

        return {
          ...product,
          totalSold: sale._sum.quantity || 0,
        };
      })
      .filter(Boolean)
      .slice(0, 12);

    return res.json({
      products: rankedProducts,
      total: rankedProducts.length,
    });
  } catch (error) {
    console.error("Get best sellers error:", error);

    return res.status(500).json({
      message: "Unable to load best-selling products.",
    });
  }
};
