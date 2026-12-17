const express = require("express");

const router = express.Router();

const {
  getSettings,
  updateSettings,
} = require("../Controllers/settingsController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Get restaurant settings
router.get(
  "/",
  protect,
  authorize("admin", "manager"),
  getSettings
);

// Update restaurant settings
router.put(
  "/",
  protect,
  authorize("admin"),
  updateSettings
);

module.exports = router;