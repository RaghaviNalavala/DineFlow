const express = require("express");

const router = express.Router();

const {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require("../Controllers/menuController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Public menu
router.get("/", getMenuItems);

// Admin menu - view all items
router.get(
  "/admin/all",
  protect,
  authorize("admin"),
  getMenuItems
);

// Get single available menu item
router.get("/:id", getMenuItem);

// Create menu item
router.post(
  "/",
  protect,
  authorize("admin"),
  createMenuItem
);

// Update menu item
router.put(
  "/:id",
  protect,
  authorize("admin"),
  updateMenuItem
);

// Delete menu item
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteMenuItem
);

module.exports = router;