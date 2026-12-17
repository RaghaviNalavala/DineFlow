const express = require("express");

const router = express.Router();

const {
  createBill,
  getBills,
  getBill,
  updateBillPaymentStatus,
} = require("../Controllers/billController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Generate Bill
router.post(
  "/",
  protect,
  authorize("admin", "manager", "cashier"),
  createBill
);

// Get All Bills
router.get(
  "/",
  protect,
  authorize("admin", "manager", "cashier"),
  getBills
);

// Update Payment Status
router.patch(
  "/:id/payment",
  protect,
  authorize("admin", "manager", "cashier"),
  updateBillPaymentStatus
);

// Get Single Bill
router.get(
  "/:id",
  protect,
  authorize("admin", "manager", "cashier"),
  getBill
);

module.exports = router;