const prisma = require("../config/prisma");

// Get the logged-in user's wishlist
exports.getWishlist = async (req, res) => {
  try {
    const wishlist = await prisma.wishlistItem.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      total: wishlist.length,
      wishlist,
    });
  } catch (error) {
    console.error("Get wishlist error:", error);

    res.status(500).json({
      message: "Failed to retrieve wishlist",
    });
  }
};

// Add a product to the wishlist
exports.addToWishlist = async (req, res) => {
  try {
    const productId = Number(req.body.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Valid product ID is required",
      });
    }

    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
    });

    if (!product || !product.isActive) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const existingItem = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId,
        },
      },
    });

    if (existingItem) {
      return res.status(409).json({
        message: "Product is already in your wishlist",
      });
    }

    const wishlistItem = await prisma.wishlistItem.create({
      data: {
        userId: req.user.id,
        productId,
      },
      include: {
        product: true,
      },
    });

    res.status(201).json({
      message: "Product added to wishlist successfully",
      wishlistItem,
    });
  } catch (error) {
    console.error("Add to wishlist error:", error);

    res.status(500).json({
      message: "Failed to add product to wishlist",
    });
  }
};

// Remove a product from the wishlist
exports.removeFromWishlist = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const wishlistItem = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId,
        },
      },
    });

    if (!wishlistItem) {
      return res.status(404).json({
        message: "Product not found in your wishlist",
      });
    }

    await prisma.wishlistItem.delete({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId,
        },
      },
    });

    res.status(200).json({
      message: "Product removed from wishlist successfully",
    });
  } catch (error) {
    console.error("Remove from wishlist error:", error);

    res.status(500).json({
      message: "Failed to remove product from wishlist",
    });
  }
};

// Clear the entire wishlist
exports.clearWishlist = async (req, res) => {
  try {
    const result = await prisma.wishlistItem.deleteMany({
      where: {
        userId: req.user.id,
      },
    });

    res.status(200).json({
      message: "Wishlist cleared successfully",
      deletedCount: result.count,
    });
  } catch (error) {
    console.error("Clear wishlist error:", error);

    res.status(500).json({
      message: "Failed to clear wishlist",
    });
  }
};
