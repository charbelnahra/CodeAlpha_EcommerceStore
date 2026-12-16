const express = require("express");
const router = express.Router();

const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} = require("../controllers/wishlistController");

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

// Add product validation
const addToWishlistValidation = [
  body("productId")
    .isInt({ min: 1 })
    .withMessage("A valid product ID is required"),
  validateRequest,
];

// All wishlist routes require authentication
router.use(protect);

// Get wishlist
router.get("/", getWishlist);

// Add product
router.post("/", addToWishlistValidation, addToWishlist);

// Remove all products
router.delete("/", clearWishlist);

// Remove one product
router.delete("/:productId", validateProductId, removeFromWishlist);

module.exports = router;
