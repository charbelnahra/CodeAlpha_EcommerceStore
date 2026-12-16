const express = require("express");
const router = express.Router();

const {
  getProductImages,
  addProductImage,
  updateProductImage,
  deleteProductImage,
} = require("../controllers/productImageController");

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

const validateImageId = [
  param("imageId").isInt({ min: 1 }).withMessage("Invalid image ID"),
  validateRequest,
];

// Image validation
const imageValidation = [
  body("url")
    .trim()
    .notEmpty()
    .withMessage("Image URL is required")
    .isURL({ require_protocol: true })
    .withMessage("Enter a valid image URL"),

  body("alt")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 255 })
    .withMessage("Alt text cannot exceed 255 characters"),

  body("isPrimary")
    .optional()
    .isBoolean()
    .withMessage("isPrimary must be true or false"),

  validateRequest,
];

// Public: get images for a product
router.get("/product/:productId", validateProductId, getProductImages);

// Admin: add image
router.post(
  "/product/:productId",
  protect,
  adminOnly,
  validateProductId,
  imageValidation,
  addProductImage,
);

// Admin: update image
router.patch(
  "/:imageId",
  protect,
  adminOnly,
  validateImageId,
  imageValidation,
  updateProductImage,
);

// Admin: delete image
router.delete(
  "/:imageId",
  protect,
  adminOnly,
  validateImageId,
  deleteProductImage,
);

module.exports = router;
