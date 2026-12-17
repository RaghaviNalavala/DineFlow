const express = require("express");

const router = express.Router();

const {
  getTables,
  getTable,
  createTable,
  updateTable,
  updateTableStatus,
  deleteTable,
} = require("../Controllers/tableController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Get all tables
router.get(
  "/",
  protect,
  authorize("admin", "manager", "waiter", "kitchen"),
  getTables
);

// Create table
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  createTable
);

// Update table status
router.patch(
  "/:id/status",
  protect,
  authorize("admin", "manager", "waiter"),
  updateTableStatus
);

// Get individual table
router.get(
  "/:id",
  protect,
  authorize("admin", "manager", "waiter", "kitchen"),
  getTable
);

// Update table details
router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  updateTable
);

// Delete table
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteTable
);

module.exports = router;