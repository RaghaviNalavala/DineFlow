const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Vegetables",
        "Fruits",
        "Meat",
        "Dairy",
        "Beverages",
        "Grains",
        "Spices",
        "Other",
      ],
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
    },

    unit: {
      type: String,
      required: true,
      enum: ["kg", "g", "litre", "ml", "pieces", "pack"],
    },

    minimumStock: {
      type: Number,
      default: 5,
      min: 0,
    },

    unitCost: {
      type: Number,
      required: true,
      min: 0,
    },

    supplier: {
      type: String,
      default: "",
      trim: true,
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

// Virtual field for stock status
inventorySchema.virtual("stockStatus").get(function () {
  if (this.quantity === 0) {
    return "Out of Stock";
  }

  if (this.quantity <= this.minimumStock) {
    return "Low Stock";
  }

  return "In Stock";
});

inventorySchema.set("toJSON", {
  virtuals: true,
});

inventorySchema.set("toObject", {
  virtuals: true,
});

const Inventory = mongoose.model(
  "Inventory",
  inventorySchema
);

module.exports = Inventory;