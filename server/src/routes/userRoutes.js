const express = require("express");
const router = express.Router();

const { getAllUsers, getUserById } = require("../controllers/userController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// All customer-management routes require admin access.
router.use(protect, adminOnly);

router.get("/admin/all", getAllUsers);

router.get("/admin/:id", getUserById);

module.exports = router;
