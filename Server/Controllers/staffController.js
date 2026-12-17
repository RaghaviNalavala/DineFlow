const User = require("../Models/User");
const mongoose = require("mongoose");

// Allowed staff roles
const staffRoles = [
  "waiter",
  "kitchen",
  "manager",
  "cashier",
];

// ======================================
// GET ALL STAFF
// GET /api/staff
// ======================================

const getStaff = async (req, res) => {
  try {
    const { role, search } = req.query;

    const filter = {
      role: { $in: staffRoles },
    };

    if (role) {
      if (!staffRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid staff role",
        });
      }

      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const staff = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: staff.length,
      staff,
    });

  } catch (error) {
    console.error("Get Staff Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve staff",
    });
  }
};


// ======================================
// GET SINGLE STAFF
// GET /api/staff/:id
// ======================================

const getStaffMember = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const staff = await User.findOne({
      _id: id,
      role: { $in: staffRoles },
    }).select("-password");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    res.status(200).json({
      success: true,
      staff,
    });

  } catch (error) {
    console.error("Get Staff Member Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve staff member",
    });
  }
};


// ======================================
// CREATE STAFF
// POST /api/staff
// ADMIN ONLY
// ======================================

const createStaff = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
    } = req.body;

    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required staff details",
      });
    }

    if (!staffRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role",
      });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const staff = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message: "Staff member created successfully",
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
        isActive: staff.isActive,
      },
    });

  } catch (error) {
    console.error("Create Staff Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to create staff member",
    });
  }
};


// ======================================
// UPDATE STAFF
// PUT /api/staff/:id
// ADMIN ONLY
// ======================================

const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const staff = await User.findOne({
      _id: id,
      role: { $in: staffRoles },
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    const { name, email, phone, role } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      staff.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email is already registered",
        });
      }

      staff.email = normalizedEmail;
    }

    if (phone !== undefined) {
      if (!/^[0-9]{10}$/.test(phone)) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid 10-digit phone number",
        });
      }

      staff.phone = phone;
    }

    if (role !== undefined) {
      if (!staffRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid staff role",
        });
      }

      staff.role = role;
    }

    await staff.save();

    res.status(200).json({
      success: true,
      message: "Staff member updated successfully",
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
        isActive: staff.isActive,
      },
    });

  } catch (error) {
    console.error("Update Staff Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update staff member",
    });
  }
};


// ======================================
// UPDATE STAFF STATUS
// PATCH /api/staff/:id/status
// ADMIN ONLY
// ======================================

const updateStaffStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const staff = await User.findOneAndUpdate(
      {
        _id: id,
        role: { $in: staffRoles },
      },
      { isActive },
      {
        new: true,
      }
    ).select("-password");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    res.status(200).json({
      success: true,
      message: isActive
        ? "Staff account activated"
        : "Staff account deactivated",
      staff,
    });

  } catch (error) {
    console.error("Staff Status Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update staff status",
    });
  }
};


// ======================================
// DELETE STAFF
// DELETE /api/staff/:id
// ADMIN ONLY
// ======================================

const deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const staff = await User.findOne({
      _id: id,
      role: { $in: staffRoles },
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    await staff.deleteOne();

    res.status(200).json({
      success: true,
      message: "Staff member deleted successfully",
    });

  } catch (error) {
    console.error("Delete Staff Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete staff member",
    });
  }
};


module.exports = {
  getStaff,
  getStaffMember,
  createStaff,
  updateStaff,
  updateStaffStatus,
  deleteStaff,
};