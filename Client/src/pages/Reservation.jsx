import { useState } from "react";
import { CalendarDays, Clock } from "lucide-react";

import API from "../services/api";
import "../styles/Reservation.css";

function Reservation() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    guests: "2",
    requests: "",
  });

  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Create reservation through backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const payload = {
        customerName: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        reservationDate: form.date,
        reservationTime: form.time,
        guests: Number(form.guests),
        specialRequests: form.requests.trim(),
      };

      const response = await API.post(
        "/reservations",
        payload
      );

      const savedReservation =
        response.data.reservation || response.data;

      setReservation({
        ...form,
        reservationCode: savedReservation.reservationCode,
        status: savedReservation.status || "Pending",
      });

    } catch (err) {
      console.error("Reservation error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to create reservation. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const createAnotherReservation = () => {
    setReservation(null);

    setForm({
      name: "",
      email: "",
      phone: "",
      date: "",
      time: "",
      guests: "2",
      requests: "",
    });

    setError("");
  };

  return (
    <div className="reservation-page">

      <header className="reservation-header">
        <h2>
          Dine<span>Flow</span>
        </h2>

        <a href="/">Home</a>
      </header>

      <section className="reservation-container">

        <div className="reservation-intro">
          <p>BOOK YOUR TABLE</p>
          <h1>Make a Reservation</h1>
          <span>
            Reserve your perfect dining experience.
          </span>
        </div>

        {!reservation ? (

          <form
            className="reservation-form"
            onSubmit={handleSubmit}
          >

            <h2>Reservation Details</h2>

            {error && (
              <p className="reservation-error">{error}</p>
            )}

            <div className="reservation-grid">

              <div className="form-group">
                <label>Full Name</label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  pattern="[0-9]{10}"
                  title="Enter a 10-digit phone number"
                  required
                />
              </div>

              <div className="form-group">
                <label>Number of Guests</label>

                <select
                  name="guests"
                  value={form.guests}
                  onChange={handleChange}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
                    (number) => (
                      <option key={number} value={number}>
                        {number} Guests
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="form-group">
                <label>Reservation Date</label>

                <div className="input-icon">
                  <CalendarDays size={18} />

                  <input
                    type="date"
                    name="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Reservation Time</label>

                <div className="input-icon">
                  <Clock size={18} />

                  <select
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Time</option>

                    {[
                      "12:00 PM",
                      "01:00 PM",
                      "02:00 PM",
                      "06:00 PM",
                      "07:00 PM",
                      "08:00 PM",
                      "09:00 PM",
                    ].map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

            </div>

            <div className="form-group">
              <label>Special Requests</label>

              <textarea
                name="requests"
                value={form.requests}
                onChange={handleChange}
                placeholder="Any special requests?"
                rows="4"
              />
            </div>

            <button
              type="submit"
              className="reservation-submit"
              disabled={loading}
            >
              {loading
                ? "Creating Reservation..."
                : "Confirm Reservation"}
            </button>

          </form>

        ) : (

          <div className="reservation-success">

            <div className="success-icon">✓</div>

            <h2>Reservation Submitted!</h2>

            <p>
              Your table reservation has been created successfully.
            </p>

            <div className="reservation-ticket">

              <h3>Reservation Details</h3>

              <p>
                <strong>Code:</strong>{" "}
                {reservation.reservationCode}
              </p>

              <p>
                <strong>Name:</strong> {reservation.name}
              </p>

              <p>
                <strong>Email:</strong> {reservation.email}
              </p>

              <p>
                <strong>Date:</strong> {reservation.date}
              </p>

              <p>
                <strong>Time:</strong> {reservation.time}
              </p>

              <p>
                <strong>Guests:</strong> {reservation.guests}
              </p>

              <p>
                <strong>Status:</strong> {reservation.status}
              </p>

            </div>

            <button
              onClick={createAnotherReservation}
              className="cancel-reservation"
            >
              Make Another Reservation
            </button>

          </div>

        )}

      </section>
    </div>
  );
}

export default Reservation;