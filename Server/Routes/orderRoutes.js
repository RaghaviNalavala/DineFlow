const express = require("express");

const router = express.Router();

const {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  deleteOrder,
} = require("../Controllers/orderController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Public customer order placement
router.post("/", createOrder);

// View all orders
router.get(
  "/",
  protect,
  authorize("admin", "manager", "waiter", "kitchen", "cashier"),
  getOrders
);

// View individual order
router.get(
  "/:id",
  protect,
  authorize("admin", "manager", "waiter", "kitchen", "cashier"),
  getOrder
);

// Update order status
router.patch(
  "/:id/status",
  protect,
  authorize("admin", "manager", "waiter", "kitchen"),
  updateOrderStatus
);

// Delete order
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteOrder
);

module.exports = router;