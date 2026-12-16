const express = require("express");
const router = express.Router();

const {
  createPayment,
  getPaymentById,
  getMyPayments,
  getAllPayments,
  updatePaymentStatus,
} = require("../controllers/paymentController");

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

// Payment ID validation
const validatePaymentId = [
  param("id").isInt({ min: 1 }).withMessage("Invalid payment ID"),
  validateRequest,
];

// Order ID validation
const validateOrderId = [
  param("orderId").isInt({ min: 1 }).withMessage("Invalid order ID"),
  validateRequest,
];

// Payment status validation
const paymentStatusValidation = [
  body("status")
    .isIn(["PENDING", "SUCCEEDED", "FAILED", "REFUNDED"])
    .withMessage("Invalid payment status"),
  validateRequest,
];

// All payment routes require authentication
router.use(protect);

// ==========================================
// ADMIN ROUTES
// ==========================================

router.get("/admin/all", adminOnly, getAllPayments);

router.patch(
  "/admin/:id/status",
  adminOnly,
  validatePaymentId,
  paymentStatusValidation,
  updatePaymentStatus,
);

// ==========================================
// CUSTOMER ROUTES
// ==========================================

router.post("/order/:orderId", validateOrderId, createPayment);

router.get("/", getMyPayments);

router.get("/:id", validatePaymentId, getPaymentById);

module.exports = router;
