
const express = require("express");
const cors = require("cors");

// Import Routes
const authRoutes = require("./Routes/authRoutes");
const menuRoutes = require("./Routes/menuRoutes");
const tableRoutes = require("./Routes/tableRoutes");
const reservationRoutes = require("./Routes/reservationRoutes");
const orderRoutes = require("./Routes/orderRoutes");
const kitchenRoutes = require("./Routes/kitchenRoutes");
const billRoutes = require("./Routes/billRoutes");
const inventoryRoutes = require("./Routes/inventoryRoutes");
const staffRoutes = require("./Routes/staffRoutes");
const salesRoutes = require("./Routes/salesRoutes");
const settingsRoutes = require("./Routes/settingsRoutes");
const qrRoutes = require("./Routes/qrRoutes");

const app = express();

// ======================================
// CORS CONFIGURATION
// ==================================
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://192.168.1.8:5173",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
// ======================================
// GLOBAL MIDDLEWARE
// ======================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ======================================
// API ROUTES
// ======================================

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/kitchen", kitchenRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/staff", staffRoutes);

// Sales Reports
app.use("/api/reports", salesRoutes);

// Settings
app.use("/api/settings", settingsRoutes);

// QR Code
app.use("/api/qr", qrRoutes);

// ======================================
// WELCOME ROUTE
// ======================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to DineFlow API",
  });
});

// ======================================
// HEALTH CHECK
// ======================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DineFlow Backend is running successfully!",
  });
});

// ======================================
// 404 ROUTE
// ======================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ======================================
// GLOBAL ERROR HANDLER
// ======================================

app.use((err, req, res, next) => {
  console.error("Backend Error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

module.exports = app;