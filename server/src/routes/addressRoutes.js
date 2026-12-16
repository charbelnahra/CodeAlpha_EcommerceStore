const express = require("express");
const router = express.Router();

const {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} = require("../controllers/addressController");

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

// Address ID validation
const validateAddressId = [
  param("id").isInt({ min: 1 }).withMessage("Invalid address ID"),
  validateRequest,
];

// Address fields validation
const addressFieldsValidation = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ max: 100 })
    .withMessage("Full name cannot exceed 100 characters"),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .isLength({ max: 30 })
    .withMessage("Phone number is too long"),

  body("street")
    .trim()
    .notEmpty()
    .withMessage("Street is required")
    .isLength({ max: 200 }),

  body("city")
    .trim()
    .notEmpty()
    .withMessage("City is required")
    .isLength({ max: 100 }),

  body("country")
    .trim()
    .notEmpty()
    .withMessage("Country is required")
    .isLength({ max: 100 }),

  body("postalCode").optional().isString().trim().isLength({ max: 20 }),

  body("isDefault")
    .optional()
    .isBoolean()
    .withMessage("isDefault must be true or false"),

  validateRequest,
];

// Update validation: all fields optional
const updateAddressValidation = [
  body("fullName").optional().trim().notEmpty().isLength({ max: 100 }),

  body("phone").optional().trim().notEmpty().isLength({ max: 30 }),

  body("street").optional().trim().notEmpty().isLength({ max: 200 }),

  body("city").optional().trim().notEmpty().isLength({ max: 100 }),

  body("country").optional().trim().notEmpty().isLength({ max: 100 }),

  body("postalCode").optional().isString().trim().isLength({ max: 20 }),

  body("isDefault").optional().isBoolean(),

  validateRequest,
];

// All address routes require authentication
router.use(protect);

// Get all addresses
router.get("/", getAddresses);

// Create address
router.post("/", addressFieldsValidation, createAddress);

// Set default address
router.patch("/:id/default", validateAddressId, setDefaultAddress);

// Update address
router.put("/:id", validateAddressId, updateAddressValidation, updateAddress);

// Delete address
router.delete("/:id", validateAddressId, deleteAddress);

module.exports = router;
