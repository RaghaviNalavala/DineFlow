const Settings = require("../Models/Settings");

// ======================================
// GET RESTAURANT SETTINGS
// GET /api/settings
// ======================================

const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({
      key: "restaurant",
    });

    // Create default settings if none exist
    if (!settings) {
      settings = await Settings.create({
        key: "restaurant",
      });
    }

    res.status(200).json({
      success: true,
      message: "Settings retrieved successfully",
      settings,
    });

  } catch (error) {
    console.error("Get Settings Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve settings",
    });
  }
};


// ======================================
// UPDATE RESTAURANT SETTINGS
// PUT /api/settings
// ======================================

const updateSettings = async (req, res) => {
  try {
    const {
      restaurantName,
      email,
      phone,
      address,
      openingTime,
      closingTime,
      gstRate,
      serviceChargeRate,
      notifications,
    } = req.body;

    const updates = {};

    // Validate and prepare text fields
    if (restaurantName !== undefined) {
      if (
        typeof restaurantName !== "string" ||
        !restaurantName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid restaurant name is required",
        });
      }

      updates.restaurantName = restaurantName.trim();
    }

    if (email !== undefined) {
      if (
        typeof email !== "string" ||
        (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid email address",
        });
      }

      updates.email = email.trim().toLowerCase();
    }

    if (phone !== undefined) {
      if (
        typeof phone !== "string" ||
        (phone && !/^[0-9]{10}$/.test(phone))
      ) {
        return res.status(400).json({
          success: false,
          message: "Phone number must contain 10 digits",
        });
      }

      updates.phone = phone;
    }

    if (address !== undefined) {
      updates.address = address;
    }

    // Validate operating hours
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (openingTime !== undefined) {
      if (!timeRegex.test(openingTime)) {
        return res.status(400).json({
          success: false,
          message: "Invalid opening time",
        });
      }

      updates.openingTime = openingTime;
    }

    if (closingTime !== undefined) {
      if (!timeRegex.test(closingTime)) {
        return res.status(400).json({
          success: false,
          message: "Invalid closing time",
        });
      }

      updates.closingTime = closingTime;
    }

    // Validate GST and service charge
    if (gstRate !== undefined) {
      const rate = Number(gstRate);

      if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        return res.status(400).json({
          success: false,
          message: "GST must be between 0 and 100",
        });
      }

      updates.gstRate = rate;
    }

    if (serviceChargeRate !== undefined) {
      const rate = Number(serviceChargeRate);

      if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        return res.status(400).json({
          success: false,
          message: "Service charge must be between 0 and 100",
        });
      }

      updates.serviceChargeRate = rate;
    }

    // Validate notification preferences
    if (notifications !== undefined) {
      if (
        !notifications ||
        typeof notifications !== "object" ||
        Array.isArray(notifications)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid notification settings",
        });
      }

      const allowedNotifications = [
        "newOrders",
        "reservations",
        "emailNotifications",
      ];

      for (const [key, value] of Object.entries(notifications)) {
        if (
          !allowedNotifications.includes(key) ||
          typeof value !== "boolean"
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid notification preference",
          });
        }

        updates[`notifications.${key}`] = value;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid settings provided",
      });
    }

    const settings = await Settings.findOneAndUpdate(
      { key: "restaurant" },
      {
        $set: updates,
        $setOnInsert: { key: "restaurant" },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Restaurant settings updated successfully",
      settings,
    });

  } catch (error) {
    console.error("Update Settings Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update restaurant settings",
    });
  }
};


module.exports = {
  getSettings,
  updateSettings,
};