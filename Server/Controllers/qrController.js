
const Table = require("../Models/Table");
const mongoose = require("mongoose");

const FRONTEND_URL = (
  process.env.CLIENT_URL || "http://192.168.1.8:5173"
).replace(/\/$/, "");

// Generate Restaurant Menu QR
const generateMenuQR = async (req, res) => {
  try {
    const qrURL = `${FRONTEND_URL}/customer`;

    res.status(200).json({
      success: true,
      message: "Restaurant menu QR URL generated",
      qrCode: qrURL,
    });
  } catch (error) {
    console.error("Menu QR Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to generate menu QR",
    });
  }
};

// Generate Table QR
const generateTableQR = async (req, res) => {
  try {
    const { tableId } = req.params;

    if (!mongoose.isValidObjectId(tableId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid table ID",
      });
    }

    const table = await Table.findById(tableId);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Restaurant table not found",
      });
    }

    const qrURL = `${FRONTEND_URL}/customer?table=${table._id}`;

    table.qrCodeUrl = qrURL;
    await table.save();

    res.status(200).json({
      success: true,
      message: "Table QR generated successfully",
      qrCode: qrURL,
      table: {
        id: table._id,
        name: table.name,
      },
    });
  } catch (error) {
    console.error("Table QR Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to generate table QR",
    });
  }
};

// Get Existing Table QR
const getTableQR = async (req, res) => {
  try {
    const { tableId } = req.params;

    if (!mongoose.isValidObjectId(tableId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid table ID",
      });
    }

    const table = await Table.findById(tableId);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    const qrURL =
      table.qrCodeUrl ||
      `${FRONTEND_URL}/customer?table=${table._id}`;

    res.status(200).json({
      success: true,
      qrCode: qrURL,
      table: {
        id: table._id,
        name: table.name,
        seats: table.seats,
      },
    });
  } catch (error) {
    console.error("Get Table QR Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve table QR",
    });
  }
};

module.exports = {
  generateMenuQR,
  generateTableQR,
  getTableQR,
};