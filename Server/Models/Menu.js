const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Food item name is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Food description is required"],
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Burgers",
        "Pizza",
        "Indian",
        "Drinks",
        "Desserts",
      ],
    },

    price: {
      type: Number,
      required: [true, "Food price is required"],
      min: 0,
    },

    image: {
      type: String,
      default: "",
    },

    isAvailable: {
      type: Boolean,
      default: true,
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

const Menu = mongoose.model("Menu", menuSchema);

module.exports = Menu;