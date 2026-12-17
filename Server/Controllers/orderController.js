
const Order = require("../Models/Order");
const Menu = require("../Models/Menu");
const Table = require("../Models/Table");

const mongoose = require("mongoose");
const crypto = require("crypto");

// ======================================
// GENERATE ORDER NUMBER
// ======================================

const generateOrderNumber = () => {
  return "DF" + crypto.randomBytes(4).toString("hex").toUpperCase();
};

// ======================================
// CREATE ORDER
// POST /api/orders
// ======================================

const createOrder = async (req, res) => {
  try {
    const {
      customer,
      items,
      tableId,
      paymentMethod,
      specialInstructions,
    } = req.body;

    // Validate customer
    if (
      !customer ||
      typeof customer.name !== "string" ||
      !customer.name.trim() ||
      !/^[0-9]{10}$/.test(customer.phone || "")
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid customer name and 10-digit phone are required",
      });
    }

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please add items to your order",
      });
    }

    // Validate payment method
    const paymentMethods = ["UPI", "Cash", "Card"];

    if (!paymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Validate and combine duplicate menu items
    const itemQuantities = new Map();

    for (const item of items) {
      // Supports both frontend field names
      const menuItemId = item.menuItem || item.menuItemId;

      if (
        !mongoose.isValidObjectId(menuItemId) ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid food item or quantity",
        });
      }

      const id = menuItemId.toString();

      itemQuantities.set(
        id,
        (itemQuantities.get(id) || 0) + Number(item.quantity)
      );
    }

    // Fetch actual menu prices from database
    const menuIds = [...itemQuantities.keys()];

    const menuItems = await Menu.find({
      _id: { $in: menuIds },
      isAvailable: true,
    });

    if (menuItems.length !== menuIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more food items are unavailable",
      });
    }

    // Prepare order items using database prices
    const orderItems = menuItems.map((menuItem) => {
      const quantity = itemQuantities.get(
        menuItem._id.toString()
      );

      return {
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity,
        subtotal: menuItem.price * quantity,
      };
    });

    // Calculate bill
    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    const taxRate = 5;
    const serviceChargeRate = 5;

    const taxAmount = Number(
      (subtotal * taxRate / 100).toFixed(2)
    );

    const serviceCharge = Number(
      (subtotal * serviceChargeRate / 100).toFixed(2)
    );

    const discount = 0;

    const totalAmount = Number(
      (
        subtotal +
        taxAmount +
        serviceCharge -
        discount
      ).toFixed(2)
    );

    // Validate table if provided
    let table = null;

    if (tableId) {
      if (!mongoose.isValidObjectId(tableId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid table ID",
        });
      }

      table = await Table.findById(tableId);

      if (!table) {
        return res.status(404).json({
          success: false,
          message: "Restaurant table not found",
        });
      }
    }

    // Create order
    const order = await Order.create({
      orderNumber: generateOrderNumber(),

      customer: {
        name: customer.name.trim(),
        phone: customer.phone,
        email: customer.email || "",
      },

      table: table ? table._id : null,

      tableName: table
        ? table.name
        : "Not Assigned",

      items: orderItems,

      specialInstructions: specialInstructions || "",

      subtotal,
      taxRate,
      taxAmount,
      serviceChargeRate,
      serviceCharge,
      discount,
      totalAmount,

      paymentMethod,
      paymentStatus: "Pending",
      orderStatus: "Pending",

      createdBy: req.user ? req.user._id : null,
    });

    // Mark table as occupied
    if (table && table.status === "Available") {
      table.status = "Occupied";
      await table.save();
    }

    // Send real-time event
    const io = req.app.get("io");

    if (io) {
      io.emit("newOrder", order);
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });

  } catch (error) {
    console.error("Create Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to place order",
    });
  }
};

// ======================================
// GET ALL ORDERS
// GET /api/orders
// ======================================

const getOrders = async (req, res) => {
  try {
    const { status, tableId } = req.query;

    const filter = {};

    if (status) {
      filter.orderStatus = status;
    }

    if (tableId) {
      if (!mongoose.isValidObjectId(tableId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid table ID",
        });
      }

      filter.table = tableId;
    }

    const orders = await Order.find(filter)
      .populate("table", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Get Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve orders",
    });
  }
};

// ======================================
// GET SINGLE ORDER
// GET /api/orders/:id
// ======================================

const getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(id)
      .populate("table", "name");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });

  } catch (error) {
    console.error("Get Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve order",
    });
  }
};

// ======================================
// UPDATE ORDER STATUS
// PATCH /api/orders/:id/status
// ======================================

const updateOrderStatus = async (req, res) => {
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
      "Pending",
      "Preparing",
      "Ready",
      "Served",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { orderStatus },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Send real-time updates
    const io = req.app.get("io");

    if (io) {
      io.emit("orderUpdated", order);
      io.emit("kitchenOrderUpdated", order);
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });

  } catch (error) {
    console.error("Update Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
    });
  }
};

// ======================================
// DELETE ORDER
// DELETE /api/orders/:id
// ======================================

const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findByIdAndDelete(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });

  } catch (error) {
    console.error("Delete Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete order",
    });
  }
};

// ======================================
// EXPORT CONTROLLERS
// ======================================

module.exports = {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  deleteOrder,
};
