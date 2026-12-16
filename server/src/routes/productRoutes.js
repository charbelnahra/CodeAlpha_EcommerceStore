const express = require("express");
const router = express.Router();

const {
  getProducts,
  getProductById,
  getLowStockProducts,
  getStockHistory,
  updateProductStock,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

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

// Product ID validation
const validateProductId = [
  param("id").isInt({ min: 1 }).withMessage("Invalid product ID"),
  validateRequest,
];

// Product creation validation
const createProductValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Product name is required")
    .isLength({ max: 150 })
    .withMessage("Product name cannot exceed 150 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be text"),

  body("price")
    .notEmpty()
    .withMessage("Price is required")
    .isFloat({ gt: 0 })
    .withMessage("Price must be greater than zero"),

  body("stockQuantity")
    .notEmpty()
    .withMessage("Stock quantity is required")
    .isInt({ min: 0 })
    .withMessage("Stock quantity must be a non-negative integer"),

  body("categoryId")
    .notEmpty()
    .withMessage("Category ID is required")
    .isInt({ min: 1 })
    .withMessage("Invalid category ID"),

  validateRequest,
];

// Product update validation
const updateProductValidation = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Product name cannot be empty")
    .isLength({ max: 150 })
    .withMessage("Product name cannot exceed 150 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be text"),

  body("price")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Price must be greater than zero"),

  body("stockQuantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock quantity must be a non-negative integer"),

  body("categoryId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid category ID"),

  validateRequest,
];

// Stock update validation
const stockValidation = [
  body("stockQuantity")
    .notEmpty()
    .withMessage("Stock quantity is required")
    .isInt({ min: 0 })
    .withMessage("Stock quantity must be a non-negative integer"),

  validateRequest,
];

// ==========================================
// PUBLIC ROUTES
// ==========================================

router.get("/", getProducts);
router.get("/:id", validateProductId, getProductById);

// ==========================================
// ADMIN REPORTING ROUTES
// ==========================================

router.get("/admin/low-stock", protect, adminOnly, getLowStockProducts);
router.get("/admin/stock-history", protect, adminOnly, getStockHistory);

// ==========================================
// ADMIN PRODUCT MANAGEMENT
// ==========================================

router.post("/", protect, adminOnly, createProductValidation, createProduct);

router.put(
  "/:id",
  protect,
  adminOnly,
  validateProductId,
  updateProductValidation,
  updateProduct,
);

router.patch(
  "/:id/stock",
  protect,
  adminOnly,
  validateProductId,
  stockValidation,
  updateProductStock,
);

router.delete("/:id", protect, adminOnly, validateProductId, deleteProduct);

module.exports = router;
