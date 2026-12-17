const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Table name is required"],
      unique: true,
      trim: true,
    },

    seats: {
      type: Number,
      required: [true, "Seating capacity is required"],
      min: 1,
      max: 50,
    },

    location: {
      type: String,
      required: true,
      enum: ["Indoor", "Outdoor", "VIP"],
      default: "Indoor",
    },

    status: {
      type: String,
      enum: ["Available", "Occupied", "Reserved"],
      default: "Available",
    },

    qrCodeUrl: {
      type: String,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

const Table = mongoose.model("Table", tableSchema);

module.exports = Table;