const Order = require("../Models/Order");
const mongoose = require("mongoose");

// ======================================
// GET KITCHEN ORDERS
// GET /api/kitchen/orders
// ======================================

const getKitchenOrders = async (req, res) => {
  try {
    const { status } = req.query;

    const allowedStatuses = [
      "Pending",
      "Preparing",
      "Ready",
      "Served",
    ];

    const filter = {};

    if (status) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status",
        });
      }

      filter.orderStatus = status;
    } else {
      filter.orderStatus = {
        $in: ["Pending", "Preparing", "Ready"],
      };
    }

    const orders = await Order.find(filter)
      .populate("table", "name")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Get Kitchen Orders Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve kitchen orders",
    });
  }
};


// ======================================
// UPDATE KITCHEN ORDER STATUS
// PATCH /api/kitchen/orders/:id/status
// ======================================

const updateKitchenOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const allowedStatuses = [
      "Preparing",
      "Ready",
      "Served",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid kitchen order status",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.orderStatus = orderStatus;

    await order.save();

    // Notify connected clients
    const io = req.app.get("io");

    if (io) {
      io.emit("orderUpdated", order);
      io.emit("kitchenOrderUpdated", order);
    }

    res.status(200).json({
      success: true,
      message: "Kitchen order status updated successfully",
      order,
    });

  } catch (error) {
    console.error("Kitchen Update Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update kitchen order",
    });
  }
};


module.exports = {
  getKitchenOrders,
  updateKitchenOrderStatus,
};