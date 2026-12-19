const express = require("express");
const router = express.Router();

const {
  updateShipping,
  getMyShipment,
  getShipmentByOrderId,
  getMyShipments,
} = require("../controllers/shippingController");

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

// Order ID validation
const validateOrderId = [
  param("orderId").isInt({ min: 1 }).withMessage("Invalid order ID"),
  validateRequest,
];

// Shipping update validation
const updateShippingValidation = [
  body("shippingCarrier")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Shipping carrier is required")
    .isLength({ max: 100 }),

  body("trackingNumber")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Tracking number is required")
    .isLength({ max: 100 }),

  body("estimatedDelivery")
    .optional()
    .isISO8601()
    .withMessage("Enter a valid estimated delivery date"),

  validateRequest,
];

// ==========================================
// CUSTOMER ROUTES
// ==========================================

router.get("/my-orders", protect, getMyShipments);

router.get("/my-orders/:orderId", protect, validateOrderId, getMyShipment);

// ==========================================
// ADMIN ROUTES
// ==========================================

router.patch(
  "/:orderId",
  protect,
  adminOnly,
  validateOrderId,
  updateShippingValidation,
  updateShipping,
);

router.get(
  "/admin/:orderId",
  protect,
  adminOnly,
  validateOrderId,
  getShipmentByOrderId,
);

module.exports = router;
