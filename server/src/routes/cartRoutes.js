const express = require("express");
const router = express.Router();

const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");

const { protect } = require("../middleware/authMiddleware");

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

// Product ID validation
const validateProductId = [
  param("productId").isInt({ min: 1 }).withMessage("Invalid product ID"),
  validateRequest,
];

// Add cart item validation
const addToCartValidation = [
  body("productId")
    .isInt({ min: 1 })
    .withMessage("Valid product ID is required"),

  body("quantity")
    .isInt({ min: 1, max: 1000 })
    .withMessage("Quantity must be between 1 and 1000"),

  validateRequest,
];

// Update cart item validation
const updateCartItemValidation = [
  body("quantity")
    .isInt({ min: 1, max: 1000 })
    .withMessage("Quantity must be between 1 and 1000"),

  validateRequest,
];

// All cart routes require authentication
router.use(protect);

router.get("/", getCart);

router.post("/items", addToCartValidation, addToCart);

router.patch(
  "/items/:productId",
  validateProductId,
  updateCartItemValidation,
  updateCartItem,
);

router.delete("/items/:productId", validateProductId, removeCartItem);

router.delete("/", clearCart);

module.exports = router;
