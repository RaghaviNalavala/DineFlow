const Inventory = require("../Models/Inventory");
const mongoose = require("mongoose");

// ======================================
// GET ALL INVENTORY ITEMS
// GET /api/inventory
// ======================================

const getInventoryItems = async (req, res) => {
  try {
    const { category, search, lowStock } = req.query;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.name = {
        $regex: search,
        $options: "i",
      };
    }

    if (lowStock === "true") {
      filter.$expr = {
        $lte: ["$quantity", "$minimumStock"],
      };
    }

    const items = await Inventory.find(filter)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });

  } catch (error) {
    console.error("Get Inventory Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve inventory",
    });
  }
};


// ======================================
// GET SINGLE INVENTORY ITEM
// GET /api/inventory/:id
// ======================================

const getInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    const item = await Inventory.findById(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    res.status(200).json({
      success: true,
      item,
    });

  } catch (error) {
    console.error("Get Inventory Item Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve inventory item",
    });
  }
};


// ======================================
// CREATE INVENTORY ITEM
// POST /api/inventory
// ======================================

const createInventoryItem = async (req, res) => {
  try {
    const {
      name,
      category,
      quantity,
      unit,
      minimumStock,
      unitCost,
      supplier,
    } = req.body;

    if (
      !name ||
      !category ||
      quantity === undefined ||
      !unit ||
      unitCost === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required inventory details",
      });
    }

    const numericQuantity = Number(quantity);
    const numericCost = Number(unitCost);
    const numericMinimum = minimumStock === undefined
      ? 5
      : Number(minimumStock);

    if (
      !Number.isFinite(numericQuantity) ||
      numericQuantity < 0 ||
      !Number.isFinite(numericCost) ||
      numericCost < 0 ||
      !Number.isFinite(numericMinimum) ||
      numericMinimum < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid stock and cost values",
      });
    }

    const item = await Inventory.create({
      name,
      category,
      quantity: numericQuantity,
      unit,
      minimumStock: numericMinimum,
      unitCost: numericCost,
      supplier: supplier || "",
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Inventory item added successfully",
      item,
    });

  } catch (error) {
    console.error("Create Inventory Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to add inventory item",
    });
  }
};


// ======================================
// UPDATE INVENTORY ITEM
// PUT /api/inventory/:id
// ======================================

const updateInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    const allowedFields = [
      "name",
      "category",
      "quantity",
      "unit",
      "minimumStock",
      "unitCost",
      "supplier",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    ["quantity", "minimumStock", "unitCost"].forEach((field) => {
      if (updates[field] !== undefined) {
        updates[field] = Number(updates[field]);

        if (
          !Number.isFinite(updates[field]) ||
          updates[field] < 0
        ) {
          throw new Error(`Invalid ${field} value`);
        }
      }
    });

    const item = await Inventory.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Inventory item updated successfully",
      item,
    });

  } catch (error) {
    console.error("Update Inventory Error:", error.message);

    res.status(400).json({
      success: false,
      message: error.message || "Failed to update inventory",
    });
  }
};


// ======================================
// UPDATE STOCK QUANTITY
// PATCH /api/inventory/:id/stock
// ======================================

const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, quantity } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    const numericQuantity = Number(quantity);

    if (
      !["add", "remove"].includes(action) ||
      !Number.isFinite(numericQuantity) ||
      numericQuantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid stock action and quantity",
      });
    }

    const item = await Inventory.findById(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    if (action === "add") {
      item.quantity += numericQuantity;
    } else {
      if (item.quantity < numericQuantity) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock available",
        });
      }

      item.quantity -= numericQuantity;
    }

    await item.save();

    res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      item,
    });

  } catch (error) {
    console.error("Update Stock Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update stock",
    });
  }
};


// ======================================
// DELETE INVENTORY ITEM
// DELETE /api/inventory/:id
// ======================================

const deleteInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    const item = await Inventory.findByIdAndDelete(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Inventory item deleted successfully",
    });

  } catch (error) {
    console.error("Delete Inventory Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete inventory item",
    });
  }
};


module.exports = {
  getInventoryItems,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  updateStock,
  deleteInventoryItem,
};