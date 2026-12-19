const express = require("express");
const router = express.Router();

const {
  createCoupon,
  getAllCoupons,
  validateCoupon,
  updateCoupon,
  deleteCoupon,
  getCouponAnalytics,
} = require("../controllers/couponController");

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

// Coupon ID validation
const validateCouponId = [
  param("id").isInt({ min: 1 }).withMessage("Invalid coupon ID"),
  validateRequest,
];

// Create coupon validation
const createCouponValidation = [
  body("code")
    .trim()
    .notEmpty()
    .withMessage("Coupon code is required")
    .isLength({ min: 3, max: 50 })
    .withMessage("Coupon code must be between 3 and 50 characters")
    .toUpperCase(),

  body("discountType")
    .isIn(["PERCENTAGE", "FIXED"])
    .withMessage("Discount type must be PERCENTAGE or FIXED"),

  body("discountValue")
    .isFloat({ gt: 0 })
    .withMessage("Discount value must be greater than zero"),

  body("description").optional().isString().trim().isLength({ max: 500 }),

  body("minOrderAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum order amount cannot be negative"),

  body("maxDiscount")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Maximum discount must be greater than zero"),

  body("usageLimit")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Usage limit must be a positive integer"),

  body("expiresAt")
    .optional()
    .isISO8601()
    .withMessage("Enter a valid expiration date"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be true or false"),

  validateRequest,
];

// Update coupon validation
const updateCouponValidation = [
  body("code")
    .optional()
    .trim()
    .notEmpty()
    .isLength({ min: 3, max: 50 })
    .toUpperCase(),

  body("discountType").optional().isIn(["PERCENTAGE", "FIXED"]),

  body("discountValue").optional().isFloat({ gt: 0 }),

  body("description").optional().isString().trim().isLength({ max: 500 }),

  // Allow null to clear optional fields
  body("minOrderAmount")
    .optional({ values: "null" })
    .isFloat({ min: 0 })
    .withMessage("Minimum order amount cannot be negative"),

  body("maxDiscount")
    .optional({ values: "null" })
    .isFloat({ gt: 0 })
    .withMessage("Maximum discount must be greater than zero"),

  body("usageLimit")
    .optional({ values: "null" })
    .isInt({ min: 1 })
    .withMessage("Usage limit must be a positive integer"),

  body("expiresAt")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Enter a valid expiration date"),

  body("isActive").optional().isBoolean(),

  validateRequest,
];

const validateCouponRequest = [
  body("code")
    .trim()
    .notEmpty()
    .withMessage("Coupon code is required")
    .isLength({ max: 50 })
    .toUpperCase(),

  validateRequest,
];

// ==========================================
// PUBLIC ROUTE
// ==========================================

router.post("/validate", validateCouponRequest, validateCoupon);

// ==========================================
// ADMIN ROUTES
// ==========================================

router.use(protect, adminOnly);

// Keep analytics route before parameterized routes
router.get("/admin/analytics", getCouponAnalytics);

router.post("/", createCouponValidation, createCoupon);

router.get("/", getAllCoupons);

router.patch("/:id", validateCouponId, updateCouponValidation, updateCoupon);

router.delete("/:id", validateCouponId, deleteCoupon);

module.exports = router;
