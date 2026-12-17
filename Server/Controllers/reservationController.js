const Reservation = require("../Models/Reservation");
const mongoose = require("mongoose");
const crypto = require("crypto");

// Generate Reservation Code
const generateReservationCode = () => {
  return (
    "DFR" +
    crypto.randomBytes(4).toString("hex").toUpperCase()
  );
};


// ======================================
// CREATE RESERVATION
// POST /api/reservations
// ======================================

const createReservation = async (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      reservationDate,
      reservationTime,
      guests,
      specialRequests,
    } = req.body;

    if (
      !customerName ||
      !email ||
      !phone ||
      !reservationDate ||
      !reservationTime ||
      guests === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required reservation details",
      });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number",
      });
    }

    const guestCount = Number(guests);

    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Guest count must be between 1 and 50",
      });
    }

    const date = new Date(reservationDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid reservation date",
      });
    }

    // Generate a unique reservation code
    let reservationCode;
    let existingReservation;

    do {
      reservationCode = generateReservationCode();

      existingReservation = await Reservation.findOne({
        reservationCode,
      });
    } while (existingReservation);

    const reservation = await Reservation.create({
      customerName,
      email,
      phone,
      reservationDate: date,
      reservationTime,
      guests: guestCount,
      specialRequests: specialRequests || "",
      reservationCode,
    });

    res.status(201).json({
      success: true,
      message: "Reservation created successfully",
      reservation,
    });

  } catch (error) {
    console.error("Create Reservation Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to create reservation",
    });
  }
};


// ======================================
// GET ALL RESERVATIONS
// GET /api/reservations
// ======================================

const getReservations = async (req, res) => {
  try {
    const { status, date } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (date) {
      const startDate = new Date(`${date}T00:00:00`);
      const endDate = new Date(startDate);

      if (Number.isNaN(startDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date filter",
        });
      }

      endDate.setDate(endDate.getDate() + 1);

      filter.reservationDate = {
        $gte: startDate,
        $lt: endDate,
      };
    }

    const reservations = await Reservation.find(filter)
      .sort({ reservationDate: 1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      reservations,
    });

  } catch (error) {
    console.error("Get Reservations Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve reservations",
    });
  }
};


// ======================================
// GET SINGLE RESERVATION
// GET /api/reservations/:id
// ======================================

const getReservation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reservation ID",
      });
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    res.status(200).json({
      success: true,
      reservation,
    });

  } catch (error) {
    console.error("Get Reservation Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve reservation",
    });
  }
};


// ======================================
// UPDATE RESERVATION STATUS
// PATCH /api/reservations/:id/status
// ======================================

const updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reservation ID",
      });
    }

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Cancelled",
      "Completed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reservation status",
      });
    }

    const reservation = await Reservation.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Reservation status updated successfully",
      reservation,
    });

  } catch (error) {
    console.error("Update Reservation Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update reservation",
    });
  }
};


// ======================================
// DELETE RESERVATION
// DELETE /api/reservations/:id
// ======================================

const deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reservation ID",
      });
    }

    const reservation = await Reservation.findByIdAndDelete(id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Reservation deleted successfully",
    });

  } catch (error) {
    console.error("Delete Reservation Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete reservation",
    });
  }
};


module.exports = {
  createReservation,
  getReservations,
  getReservation,
  updateReservationStatus,
  deleteReservation,
};