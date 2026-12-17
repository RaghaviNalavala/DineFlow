const Bill = require("../Models/Bill");
const Order = require("../Models/Order");
const mongoose = require("mongoose");
const crypto = require("crypto");

// Generate Bill Number
const generateBillNumber = () => {
  return "BILL" + crypto.randomBytes(4).toString("hex").toUpperCase();
};

// ======================================
// CREATE BILL
// POST /api/bills
// ======================================

const createBill = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId || !mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Valid order ID is required",
      });
    }

    // Find existing order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check whether bill already exists
    const existingBill = await Bill.findOne({
      order: orderId,
    });

    if (existingBill) {
      return res.status(409).json({
        success: false,
        message: "Bill already exists for this order",
        bill: existingBill,
      });
    }

    // Generate bill from stored order information
    const bill = await Bill.create({
      billNumber: generateBillNumber(),

      order: order._id,

      customer: order.customer,

      tableName: order.tableName,

      items: order.items.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.subtotal,
      })),

      subtotal: order.subtotal,

      taxAmount: order.taxAmount,

      serviceCharge: order.serviceCharge,

      discount: order.discount,

      totalAmount: order.totalAmount,

      paymentMethod: order.paymentMethod,

      paymentStatus: order.paymentStatus,

      generatedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Bill generated successfully",
      bill,
    });

  } catch (error) {
    console.error("Create Bill Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A bill already exists for this order",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to generate bill",
    });
  }
};

// ======================================
// GET ALL BILLS
// GET /api/bills
// ======================================

const getBills = async (req, res) => {
  try {
    const { paymentStatus } = req.query;

    const filter = {};

    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    const bills = await Bill.find(filter)
      .populate("order", "orderNumber orderStatus")
      .populate("generatedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bills.length,
      bills,
    });

  } catch (error) {
    console.error("Get Bills Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve bills",
    });
  }
};

// ======================================
// GET SINGLE BILL
// GET /api/bills/:id
// ======================================

const getBill = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bill ID",
      });
    }

    const bill = await Bill.findById(id)
      .populate("order", "orderNumber orderStatus")
      .populate("generatedBy", "name email");

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found",
      });
    }

    res.status(200).json({
      success: true,
      bill,
    });

  } catch (error) {
    console.error("Get Bill Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve bill",
    });
  }
};

// ======================================
// UPDATE PAYMENT STATUS
// PATCH /api/bills/:id/payment
// ======================================

const updateBillPaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bill ID",
      });
    }

    const allowedStatuses = ["Pending", "Paid", "Failed"];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const bill = await Bill.findById(id);

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found",
      });
    }

    // Do not manually confirm online payments.
    // UPI and Card require verified gateway confirmation.
    if (
      paymentStatus === "Paid" &&
      bill.paymentMethod !== "Cash"
    ) {
      return res.status(409).json({
        success: false,
        message: "Online payments require verified payment gateway confirmation",
      });
    }

    bill.paymentStatus = paymentStatus;

    await bill.save();

    // Keep associated order payment status synchronized
    await Order.findByIdAndUpdate(
      bill.order,
      { paymentStatus }
    );

    const io = req.app.get("io");

    if (io) {
      io.emit("billUpdated", bill);
    }

    res.status(200).json({
      success: true,
      message: "Payment status updated successfully",
      bill,
    });

  } catch (error) {
    console.error("Update Payment Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update payment status",
    });
  }
};

module.exports = {
  createBill,
  getBills,
  getBill,
  updateBillPaymentStatus,
};