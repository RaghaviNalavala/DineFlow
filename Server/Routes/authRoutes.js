
const express = require("express");

const router = express.Router();

// Import Authentication Controllers
const {
  registerUser,
  loginUser,
} = require("../Controllers/authController");

// ======================================
// CUSTOMER REGISTRATION
// POST /api/auth/register
// ======================================

router.post("/register", registerUser);

// ======================================
// USER LOGIN
// POST /api/auth/login
// ======================================

router.post("/login", loginUser);

// ======================================
// EXPORT ROUTER
// ======================================

module.exports = router;
