const express = require("express");
const router = express.Router();

const {
  requestPasswordReset,
  resetPassword,
} = require("../controllers/passwordResetController");

const { body, validationResult } = require("express-validator");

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

// Request password reset validation
const requestResetValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  validateRequest,
];

// Reset password validation
const resetPasswordValidation = [
  body("token").trim().notEmpty().withMessage("Reset token is required"),

  body("password")
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be between 8 and 72 characters"),

  validateRequest,
];

// Public routes
router.post("/request", requestResetValidation, requestPasswordReset);

router.post("/reset", resetPasswordValidation, resetPassword);

module.exports = router;
