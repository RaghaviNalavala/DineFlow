const express = require("express");

const router = express.Router();

const {
  getKitchenOrders,
  updateKitchenOrderStatus,
} = require("../Controllers/kitchenController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Get all kitchen orders
router.get(
  "/orders",
  protect,
  authorize("admin", "manager", "kitchen"),
  getKitchenOrders
);

// Update kitchen order status
router.patch(
  "/orders/:id/status",
  protect,
  authorize("admin", "manager", "kitchen"),
  updateKitchenOrderStatus
);

module.exports = router;