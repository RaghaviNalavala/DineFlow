const express = require("express");

const router = express.Router();

const {
  generateMenuQR,
  generateTableQR,
  getTableQR,
} = require("../Controllers/qrController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// General Menu QR
router.get(
  "/menu",
  protect,
  authorize("admin", "manager"),
  generateMenuQR
);

// Generate Table QR
router.post(
  "/tables/:tableId",
  protect,
  authorize("admin", "manager"),
  generateTableQR
);

// Get Existing Table QR
router.get(
  "/tables/:tableId",
  protect,
  authorize("admin", "manager"),
  getTableQR
);

module.exports = router;