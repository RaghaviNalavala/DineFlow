const Table = require("../Models/Table");
const mongoose = require("mongoose");

// ======================================
// GET ALL TABLES
// GET /api/tables
// ======================================

const getTables = async (req, res) => {
  try {
    const { status, location } = req.query;

    const filter = {};

    if (status) filter.status = status;
    if (location) filter.location = location;

    const tables = await Table.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: tables.length,
      tables,
    });

  } catch (error) {
    console.error("Get Tables Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve tables",
    });
  }
};


// ======================================
// GET SINGLE TABLE
// GET /api/tables/:id
// ======================================

const getTable = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid table ID",
      });
    }

    const table = await Table.findById(id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    res.status(200).json({
      success: true,
      table,
    });

  } catch (error) {
    console.error("Get Table Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve table",
    });
  }
};


// ======================================
// CREATE TABLE
// POST /api/tables
// ADMIN / MANAGER ONLY
// ======================================

const createTable = async (req, res) => {
  try {
    const {
      name,
      seats,
      location,
    } = req.body;

    if (!name || seats === undefined || !location) {
      return res.status(400).json({
        success: false,
        message: "Please provide table name, seats and location",
      });
    }

    const numericSeats = Number(seats);

    if (
      !Number.isInteger(numericSeats) ||
      numericSeats < 1 ||
      numericSeats > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Seating capacity must be between 1 and 50",
      });
    }

    const existingTable = await Table.findOne({
      name: name.trim(),
    });

    if (existingTable) {
      return res.status(409).json({
        success: false,
        message: "Table name already exists",
      });
    }

    const table = await Table.create({
      name: name.trim(),
      seats: numericSeats,
      location,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Table created successfully",
      table,
    });

  } catch (error) {
    console.error("Create Table Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to create table",
    });
  }
};


// ======================================
// UPDATE TABLE DETAILS
// PUT /api/tables/:id
// ADMIN / MANAGER ONLY
// ======================================

const updateTable = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid table ID",
      });
    }

    const allowedFields = [
      "name",
      "seats",
      "location",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.name !== undefined) {
      updates.name = updates.name.trim();
    }

    if (updates.seats !== undefined) {
      updates.seats = Number(updates.seats);

      if (
        !Number.isInteger(updates.seats) ||
        updates.seats < 1 ||
        updates.seats > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid seating capacity",
        });
      }
    }

    const table = await Table.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Table updated successfully",
      table,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Table name already exists",
      });
    }

    console.error("Update Table Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update table",
    });
  }
};


// ======================================
// UPDATE TABLE STATUS
// PATCH /api/tables/:id/status
// ADMIN / MANAGER / WAITER
// ======================================

const updateTableStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid table ID",
      });
    }

    const allowedStatuses = [
      "Available",
      "Occupied",
      "Reserved",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid table status",
      });
    }

    const table = await Table.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Table status updated successfully",
      table,
    });

  } catch (error) {
    console.error("Update Status Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update table status",
    });
  }
};


// ======================================
// DELETE TABLE
// DELETE /api/tables/:id
// ADMIN ONLY
// ======================================

const deleteTable = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid table ID",
      });
    }

    const table = await Table.findById(id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    if (table.status === "Occupied" || table.status === "Reserved") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete an occupied or reserved table",
      });
    }

    await table.deleteOne();

    res.status(200).json({
      success: true,
      message: "Table deleted successfully",
    });

  } catch (error) {
    console.error("Delete Table Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete table",
    });
  }
};


module.exports = {
  getTables,
  getTable,
  createTable,
  updateTable,
  updateTableStatus,
  deleteTable,
};