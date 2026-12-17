const Order = require("../Models/Order");

// Helper: Build date filter
const buildDateFilter = (startDate, endDate) => {
  const filter = {
    paymentStatus: "Paid",
  };

  if (startDate || endDate) {
    filter.createdAt = {};

    if (startDate) {
      const start = new Date(startDate);

      if (Number.isNaN(start.getTime())) {
        throw new Error("Invalid start date");
      }

      filter.createdAt.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);

      if (Number.isNaN(end.getTime())) {
        throw new Error("Invalid end date");
      }

      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  if (
    filter.createdAt?.$gte &&
    filter.createdAt?.$lte &&
    filter.createdAt.$gte > filter.createdAt.$lte
  ) {
    throw new Error("Start date cannot be after end date");
  }

  return filter;
};


// ======================================
// GET SALES SUMMARY
// GET /api/reports/summary
// ======================================

const getSalesSummary = async (req, res) => {
  try {
    const filter = buildDateFilter(
      req.query.startDate,
      req.query.endDate
    );

    const orders = await Order.find(filter);

    const totalRevenue = orders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    const totalOrders = orders.length;

    const averageOrderValue =
      totalOrders > 0
        ? totalRevenue / totalOrders
        : 0;

    const customers = new Set(
      orders.map((order) => order.customer.phone)
    );

    res.status(200).json({
      success: true,
      summary: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders,
        averageOrderValue: Number(
          averageOrderValue.toFixed(2)
        ),
        totalCustomers: customers.size,
      },
    });

  } catch (error) {
    console.error("Sales Summary Error:", error.message);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// ======================================
// GET SALES CHART DATA
// GET /api/reports/sales
// ======================================

const getSalesChart = async (req, res) => {
  try {
    const filter = buildDateFilter(
      req.query.startDate,
      req.query.endDate
    );

    const period = req.query.period || "daily";

    const formats = {
      daily: "%Y-%m-%d",
      weekly: "%G-W%V",
      monthly: "%Y-%m",
    };

    if (!formats[period]) {
      return res.status(400).json({
        success: false,
        message: "Invalid report period",
      });
    }

    const sales = await Order.aggregate([
      {
        $match: filter,
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: formats[period],
              date: "$createdAt",
              timezone: "Asia/Kolkata",
            },
          },

          revenue: {
            $sum: "$totalAmount",
          },

          totalOrders: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      period,
      sales,
    });

  } catch (error) {
    console.error("Sales Chart Error:", error.message);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// ======================================
// GET TOP SELLING ITEMS
// GET /api/reports/top-products
// ======================================

const getTopSellingItems = async (req, res) => {
  try {
    const filter = buildDateFilter(
      req.query.startDate,
      req.query.endDate
    );

    const products = await Order.aggregate([
      {
        $match: filter,
      },
      {
        $unwind: "$items",
      },
      {
        $group: {
          _id: "$items.name",

          totalSold: {
            $sum: "$items.quantity",
          },

          totalRevenue: {
            $sum: "$items.subtotal",
          },
        },
      },
      {
        $sort: {
          totalSold: -1,
        },
      },
      {
        $limit: 10,
      },
    ]);

    res.status(200).json({
      success: true,
      topProducts: products,
    });

  } catch (error) {
    console.error("Top Products Error:", error.message);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// ======================================
// GET RECENT TRANSACTIONS
// GET /api/reports/transactions
// ======================================

const getRecentTransactions = async (req, res) => {
  try {
    const filter = buildDateFilter(
      req.query.startDate,
      req.query.endDate
    );

    const transactions = await Order.find(filter)
      .select(
        "orderNumber customer items totalAmount paymentMethod paymentStatus createdAt"
      )
      .sort({
        createdAt: -1,
      })
      .limit(20);

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });

  } catch (error) {
    console.error("Transactions Error:", error.message);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


module.exports = {
  getSalesSummary,
  getSalesChart,
  getTopSellingItems,
  getRecentTransactions,
};