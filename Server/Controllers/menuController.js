
const Menu = require("../Models/Menu");
const mongoose = require("mongoose");

// ======================================
// GET ALL MENU ITEMS
// Public: Available items only
// Admin: All items
// ======================================

const getMenuItems = async (req, res) => {
  try {
    const { category, search } = req.query;

    const filter = {};

    if (!req.user || req.user.role !== "admin") {
      filter.isAvailable = true;
    }

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.name = {
        $regex: search,
        $options: "i",
      };
    }

    const menuItems = await Menu.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: menuItems.length,
      menuItems,
    });
  } catch (error) {
    console.error("Get Menu Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve menu items",
    });
  }
};

// ======================================
// GET SINGLE MENU ITEM
// ======================================

const getMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID",
      });
    }

    const menuItem = await Menu.findOne({
      _id: id,
      isAvailable: true,
    });

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    res.status(200).json({
      success: true,
      menuItem,
    });
  } catch (error) {
    console.error("Get Menu Item Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve menu item",
    });
  }
};

// ======================================
// CREATE MENU ITEM
// ======================================

const createMenuItem = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      price,
      image,
    } = req.body;

    if (!name || !description || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required menu details",
      });
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be greater than zero",
      });
    }

    const menuItem = await Menu.create({
      name,
      description,
      category,
      price: numericPrice,
      image: image || "",
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Menu item created successfully",
      menuItem,
    });
  } catch (error) {
    console.error("Create Menu Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to create menu item",
    });
  }
};

// ======================================
// UPDATE MENU ITEM
// ======================================

const updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "category",
      "price",
      "image",
      "isAvailable",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);

      if (!Number.isFinite(updates.price) || updates.price <= 0) {
        return res.status(400).json({
          success: false,
          message: "Price must be greater than zero",
        });
      }
    }

    const menuItem = await Menu.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Menu item updated successfully",
      menuItem,
    });
  } catch (error) {
    console.error("Update Menu Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update menu item",
    });
  }
};

// ======================================
// DELETE MENU ITEM
// ======================================

const deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID",
      });
    }

    const menuItem = await Menu.findByIdAndDelete(id);

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Menu item deleted successfully",
    });
  } catch (error) {
    console.error("Delete Menu Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete menu item",
    });
  }
};

module.exports = {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};