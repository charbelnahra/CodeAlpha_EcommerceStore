const express = require("express");
const router = express.Router();

const {
  checkout,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelMyOrder,
} = require("../controllers/orderController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

const { body, param, validationResult } = require("express-validator");

// ==========================================
// VALIDATION MIDDLEWARE
// ==========================================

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

// Order ID validation
const validateOrderId = [
  param("id").isInt({ min: 1 }).withMessage("Invalid order ID"),
  validateRequest,
];

// Checkout validation
const checkoutValidation = [
  body("addressId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid address ID"),

  body("shippingFullName")
    .if((value, { req }) => req.body.addressId === undefined)
    .trim()
    .notEmpty()
    .withMessage("Shipping full name is required"),

  body("shippingPhone")
    .if((value, { req }) => req.body.addressId === undefined)
    .trim()
    .notEmpty()
    .withMessage("Shipping phone is required"),

  body("shippingStreet")
    .if((value, { req }) => req.body.addressId === undefined)
    .trim()
    .notEmpty()
    .withMessage("Shipping street is required"),

  body("shippingCity")
    .if((value, { req }) => req.body.addressId === undefined)
    .trim()
    .notEmpty()
    .withMessage("Shipping city is required"),

  body("shippingCountry")
    .if((value, { req }) => req.body.addressId === undefined)
    .trim()
    .notEmpty()
    .withMessage("Shipping country is required"),

  body("shippingPostalCode")
    .optional()
    .isString()
    .withMessage("Postal code must be text"),

  body("couponCode")
    .optional()
    .isString()
    .withMessage("Coupon code must be text")
    .trim()
    .isLength({ max: 50 })
    .withMessage("Coupon code is too long"),

  validateRequest,
];

// Order status validation
const statusValidation = [
  body("status")
    .isIn(["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"])
    .withMessage("Invalid order status"),

  validateRequest,
];

// ==========================================
// ALL ROUTES REQUIRE AUTHENTICATION
// ==========================================

router.use(protect);

// ==========================================
// ADMIN ROUTES
// ==========================================

router.get("/admin/all", adminOnly, getAllOrders);

router.patch(
  "/:id/status",
  adminOnly,
  validateOrderId,
  statusValidation,
  updateOrderStatus,
);

// ==========================================
// CUSTOMER ROUTES
// ==========================================

router.post("/checkout", checkoutValidation, checkout);

router.get("/", getMyOrders);

router.get("/:id", validateOrderId, getOrderById);

router.patch("/:id/cancel", validateOrderId, cancelMyOrder);

module.exports = router;
