const express = require("express");
const router = express.Router();

const {
  createReview,
  getProductReviews,
  getMyReviews,
  updateReview,
  deleteReview,
  getAllReviews,
  adminDeleteReview,
} = require("../controllers/reviewController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

const { body, param, validationResult } = require("express-validator");

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

// ID validation
const validateProductId = [
  param("productId").isInt({ min: 1 }).withMessage("Invalid product ID"),
  validateRequest,
];

const validateReviewId = [
  param("id").isInt({ min: 1 }).withMessage("Invalid review ID"),
  validateRequest,
];

// Review creation validation
const createReviewValidation = [
  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be an integer between 1 and 5"),

  body("comment")
    .optional()
    .isString()
    .withMessage("Comment must be text")
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Comment cannot exceed 1000 characters"),

  validateRequest,
];

// Review update validation
const updateReviewValidation = [
  body("rating")
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be an integer between 1 and 5"),

  body("comment")
    .optional()
    .isString()
    .withMessage("Comment must be text")
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Comment cannot exceed 1000 characters"),

  validateRequest,
];

// ==========================================
// PUBLIC ROUTES
// ==========================================

router.get("/product/:productId", validateProductId, getProductReviews);

// ==========================================
// CUSTOMER ROUTES
// ==========================================

router.use(protect);

router.post(
  "/product/:productId",
  validateProductId,
  createReviewValidation,
  createReview,
);

router.get("/my-reviews", getMyReviews);

router.patch("/:id", validateReviewId, updateReviewValidation, updateReview);

router.delete("/:id", validateReviewId, deleteReview);

// ==========================================
// ADMIN ROUTES
// ==========================================

router.get("/admin/all", adminOnly, getAllReviews);

router.delete("/admin/:id", adminOnly, validateReviewId, adminDeleteReview);

module.exports = router;
