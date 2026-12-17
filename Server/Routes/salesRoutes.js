const express = require("express");

const router = express.Router();

const {
  getSalesSummary,
  getSalesChart,
  getTopSellingItems,
  getRecentTransactions,
} = require("../Controllers/salesController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Only Admin and Manager can access sales reports
router.use(
  protect,
  authorize("admin", "manager")
);

// Sales Summary
router.get(
  "/summary",
  getSalesSummary
);

// Daily, Weekly and Monthly Sales
router.get(
  "/sales",
  getSalesChart
);

// Top Selling Products
router.get(
  "/top-products",
  getTopSellingItems
);

// Recent Transactions
router.get(
  "/transactions",
  getRecentTransactions
);

module.exports = router;