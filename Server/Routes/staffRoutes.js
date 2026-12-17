const express = require("express");

const router = express.Router();

const {
  getStaff,
  getStaffMember,
  createStaff,
  updateStaff,
  updateStaffStatus,
  deleteStaff,
} = require("../Controllers/staffController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// All staff management endpoints require Admin access
router.use(protect, authorize("admin"));

// Get all staff
router.get("/", getStaff);

// Create staff
router.post("/", createStaff);

// Update staff status
router.patch("/:id/status", updateStaffStatus);

// Update staff details
router.put("/:id", updateStaff);

// Get individual staff
router.get("/:id", getStaffMember);

// Delete staff
router.delete("/:id", deleteStaff);

module.exports = router;