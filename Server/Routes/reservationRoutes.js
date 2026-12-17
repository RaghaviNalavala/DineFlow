const express = require("express");

const router = express.Router();

const {
  createReservation,
  getReservations,
  getReservation,
  updateReservationStatus,
  deleteReservation,
} = require("../Controllers/reservationController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Create reservation
router.post("/", createReservation);

// View all reservations
router.get(
  "/",
  protect,
  authorize("admin", "manager", "waiter"),
  getReservations
);

// Update reservation status
router.patch(
  "/:id/status",
  protect,
  authorize("admin", "manager", "waiter"),
  updateReservationStatus
);

// View individual reservation
router.get(
  "/:id",
  protect,
  authorize("admin", "manager", "waiter"),
  getReservation
);

// Delete reservation
router.delete(
  "/:id",
  protect,
  authorize("admin", "manager"),
  deleteReservation
);

module.exports = router;