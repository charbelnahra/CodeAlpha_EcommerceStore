const express = require("express");
const router = express.Router();

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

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

// Category ID validation
const validateCategoryId = [
  param("id").isInt({ min: 1 }).withMessage("Invalid category ID"),
  validateRequest,
];

// Category creation validation
const createCategoryValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Category name must be between 2 and 100 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be text"),

  validateRequest,
];

// Category update validation
const updateCategoryValidation = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category name cannot be empty")
    .isLength({ min: 2, max: 100 })
    .withMessage("Category name must be between 2 and 100 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be text"),

  validateRequest,
];

// ==========================================
// PUBLIC ROUTES
// ==========================================

router.get("/", getCategories);
router.get("/:id", validateCategoryId, getCategoryById);

// ==========================================
// ADMIN-ONLY ROUTES
// ==========================================

router.post("/", protect, adminOnly, createCategoryValidation, createCategory);

router.put(
  "/:id",
  protect,
  adminOnly,
  validateCategoryId,
  updateCategoryValidation,
  updateCategory,
);

router.delete("/:id", protect, adminOnly, validateCategoryId, deleteCategory);

module.exports = router;
