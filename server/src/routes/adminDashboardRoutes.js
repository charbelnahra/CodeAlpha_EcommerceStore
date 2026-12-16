const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
} = require("../controllers/adminDashboardController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// All dashboard routes require ADMIN authentication
router.use(protect, adminOnly);

// Dashboard statistics
router.get("/stats", getDashboardStats);

module.exports = router;
