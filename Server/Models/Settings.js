const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "restaurant",
      unique: true,
      immutable: true,
    },

    restaurantName: {
      type: String,
      required: true,
      trim: true,
      default: "DineFlow Restaurant",
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },

    openingTime: {
      type: String,
      default: "09:00",
    },

    closingTime: {
      type: String,
      default: "22:00",
    },

    gstRate: {
      type: Number,
      default: 5,
      min: 0,
      max: 100,
    },

    serviceChargeRate: {
      type: Number,
      default: 5,
      min: 0,
      max: 100,
    },

    notifications: {
      newOrders: {
        type: Boolean,
        default: true,
      },

      reservations: {
        type: Boolean,
        default: true,
      },

      emailNotifications: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Settings = mongoose.model("Settings", settingsSchema);

module.exports = Settings;