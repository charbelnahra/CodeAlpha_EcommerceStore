const prisma = require("../config/prisma");

// ============================================================
// CREATE REVIEW
// POST /api/reviews/product/:productId
// ============================================================

exports.createReview = async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const { rating, comment } = req.body;
    const userId = req.user.id;

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be an integer between 1 and 5",
      });
    }

    if (
      comment !== undefined &&
      comment !== null &&
      typeof comment !== "string"
    ) {
      return res.status(400).json({
        message: "Comment must be a string",
      });
    }

    const trimmedComment = typeof comment === "string" ? comment.trim() : null;

    if (trimmedComment && trimmedComment.length > 1000) {
      return res.status(400).json({
        message: "Comment cannot exceed 1000 characters",
      });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, isActive: true },
    });

    if (!product || !product.isActive) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Verify that the customer purchased the product
    const purchase = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: {
          userId,
          status: {
            in: ["PAID", "SHIPPED", "DELIVERED"],
          },
        },
      },
    });

    if (!purchase) {
      return res.status(403).json({
        message: "You can only review products you have purchased",
      });
    }

    const review = await prisma.review.create({
      data: {
        userId,
        productId,
        rating,
        comment: trimmedComment || null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: "Review created successfully",
      review,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "You have already reviewed this product",
      });
    }

    console.error("Create review error:", error);

    return res.status(500).json({
      message: "Failed to create review",
    });
  }
};

// ============================================================
// GET PRODUCT REVIEWS
// GET /api/reviews/product/:productId
// ============================================================

exports.getProductReviews = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.isActive) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const [reviews, result] = await Promise.all([
      prisma.review.findMany({
        where: { productId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),

      prisma.review.aggregate({
        where: { productId },
        _avg: {
          rating: true,
        },
        _count: {
          rating: true,
        },
      }),
    ]);

    return res.status(200).json({
      total: result._count.rating,
      averageRating: result._avg.rating
        ? Number(result._avg.rating.toFixed(2))
        : 0,
      reviews,
    });
  } catch (error) {
    console.error("Get product reviews error:", error);

    return res.status(500).json({
      message: "Failed to retrieve reviews",
    });
  }
};

// ============================================================
// GET MY REVIEWS
// GET /api/reviews/my-reviews
// ============================================================

exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            price: true,
            imageUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      total: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get my reviews error:", error);

    return res.status(500).json({
      message: "Failed to retrieve your reviews",
    });
  }
};

// ============================================================
// UPDATE MY REVIEW
// PATCH /api/reviews/:id
// ============================================================

exports.updateReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.id);
    const { rating, comment } = req.body;

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({
        message: "Invalid review ID",
      });
    }

    if (rating === undefined && comment === undefined) {
      return res.status(400).json({
        message: "Provide a rating or comment to update",
      });
    }

    if (
      rating !== undefined &&
      (!Number.isInteger(rating) || rating < 1 || rating > 5)
    ) {
      return res.status(400).json({
        message: "Rating must be an integer between 1 and 5",
      });
    }

    if (
      comment !== undefined &&
      comment !== null &&
      typeof comment !== "string"
    ) {
      return res.status(400).json({
        message: "Comment must be a string",
      });
    }

    const trimmedComment =
      typeof comment === "string" ? comment.trim() : comment;

    if (trimmedComment && trimmedComment.length > 1000) {
      return res.status(400).json({
        message: "Comment cannot exceed 1000 characters",
      });
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        id: reviewId,
        userId: req.user.id,
      },
    });

    if (!existingReview) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    const data = {};

    if (rating !== undefined) {
      data.rating = rating;
    }

    if (comment !== undefined) {
      data.comment = trimmedComment || null;
    }

    const updatedReview = await prisma.review.update({
      where: { id: reviewId },
      data,
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return res.status(200).json({
      message: "Review updated successfully",
      review: updatedReview,
    });
  } catch (error) {
    console.error("Update review error:", error);

    return res.status(500).json({
      message: "Failed to update review",
    });
  }
};

// ============================================================
// DELETE MY REVIEW
// DELETE /api/reviews/:id
// ============================================================

exports.deleteReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.id);

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({
        message: "Invalid review ID",
      });
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        id: reviewId,
        userId: req.user.id,
      },
    });

    if (!existingReview) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    await prisma.review.delete({
      where: { id: reviewId },
    });

    return res.status(200).json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    return res.status(500).json({
      message: "Failed to delete review",
    });
  }
};

// ============================================================
// ADMIN: GET ALL REVIEWS
// GET /api/reviews/admin/all
// ============================================================

exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      total: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get all reviews error:", error);

    return res.status(500).json({
      message: "Failed to retrieve reviews",
    });
  }
};

// ============================================================
// ADMIN: DELETE ANY REVIEW
// DELETE /api/reviews/admin/:id
// ============================================================

exports.adminDeleteReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.id);

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({
        message: "Invalid review ID",
      });
    }

    const review = await prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    await prisma.review.delete({
      where: { id: reviewId },
    });

    return res.status(200).json({
      message: "Review deleted successfully by admin",
    });
  } catch (error) {
    console.error("Admin delete review error:", error);

    return res.status(500).json({
      message: "Failed to delete review",
    });
  }
};
