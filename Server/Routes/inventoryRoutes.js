const express = require("express");

const router = express.Router();

const {
  getInventoryItems,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  updateStock,
  deleteInventoryItem,
} = require("../Controllers/inventoryController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Get all inventory items
router.get(
  "/",
  protect,
  authorize("admin", "manager", "kitchen"),
  getInventoryItems
);

// Add inventory item
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  createInventoryItem
);

// Update inventory stock
router.patch(
  "/:id/stock",
  protect,
  authorize("admin", "manager", "kitchen"),
  updateStock
);

// Get individual item
router.get(
  "/:id",
  protect,
  authorize("admin", "manager", "kitchen"),
  getInventoryItem
);

// Update inventory item
router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  updateInventoryItem
);

// Delete inventory item
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteInventoryItem
);

module.exports = router;