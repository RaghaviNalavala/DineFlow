import { useState, useEffect } from "react";
import {
  Settings,
  Store,
  Clock,
  Receipt,
  Bell,
  Save,
} from "lucide-react";

import API from "../services/api";
import "../styles/Settings.css";

function SettingsPage() {
  const [restaurant, setRestaurant] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    openingTime: "09:00",
    closingTime: "22:00",
    gst: 5,
    serviceCharge: 5,
  });

  const [notifications, setNotifications] = useState({
    newOrders: true,
    reservations: true,
    emailNotifications: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Authentication headers
  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Fetch settings from backend
  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/settings",
        getAuthConfig()
      );

      const data = response.data.settings || response.data;

      setRestaurant({
        name: data.restaurantName || "DineFlow Restaurant",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        openingTime: data.openingTime || "09:00",
        closingTime: data.closingTime || "22:00",
        gst: data.gstRate ?? 5,
        serviceCharge: data.serviceChargeRate ?? 5,
      });

      setNotifications({
        newOrders: data.notifications?.newOrders ?? true,
        reservations: data.notifications?.reservations ?? true,
        emailNotifications:
          data.notifications?.emailNotifications ?? false,
      });

    } catch (err) {
      console.error("Settings fetch error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load settings. Please check your login."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Restaurant input changes
  const handleRestaurantChange = (e) => {
    const { name, value } = e.target;

    setRestaurant((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Notification changes
  const handleNotificationChange = (e) => {
    const { name, checked } = e.target;

    setNotifications((previous) => ({
      ...previous,
      [name]: checked,
    }));
  };

  // Save settings to backend
  const saveSettings = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        restaurantName: restaurant.name,
        email: restaurant.email,
        phone: restaurant.phone,
        address: restaurant.address,
        openingTime: restaurant.openingTime,
        closingTime: restaurant.closingTime,
        gstRate: Number(restaurant.gst),
        serviceChargeRate: Number(restaurant.serviceCharge),
        notifications,
      };

      const response = await API.put(
        "/settings",
        payload,
        getAuthConfig()
      );

      setSuccess(
        response.data.message || "Settings saved successfully!"
      );

    } catch (err) {
      console.error("Settings save error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to save settings. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-page">
        <h2>Loading restaurant settings...</h2>
      </div>
    );
  }

  return (
    <div className="settings-page">

      {/* Header */}
      <div className="settings-header">
        <div>
          <h1>Restaurant Settings</h1>
          <p>Manage your restaurant information and preferences.</p>
        </div>

        <Settings size={32} />
      </div>

      {error && <p className="settings-error">{error}</p>}
      {success && <p className="settings-success">{success}</p>}

      <form onSubmit={saveSettings}>

        {/* Restaurant Information */}
        <section className="settings-section">

          <h2>
            <Store size={21} />
            Restaurant Information
          </h2>

          <div className="settings-grid">

            <div className="settings-field">
              <label>Restaurant Name</label>
              <input
                type="text"
                name="name"
                value={restaurant.name}
                onChange={handleRestaurantChange}
                required
              />
            </div>

            <div className="settings-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={restaurant.email}
                onChange={handleRestaurantChange}
                required
              />
            </div>

            <div className="settings-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={restaurant.phone}
                onChange={handleRestaurantChange}
                required
              />
            </div>

            <div className="settings-field">
              <label>Restaurant Address</label>
              <input
                type="text"
                name="address"
                value={restaurant.address}
                onChange={handleRestaurantChange}
                required
              />
            </div>

          </div>
        </section>

        {/* Operating Hours */}
        <section className="settings-section">

          <h2>
            <Clock size={21} />
            Operating Hours
          </h2>

          <div className="settings-grid">

            <div className="settings-field">
              <label>Opening Time</label>
              <input
                type="time"
                name="openingTime"
                value={restaurant.openingTime}
                onChange={handleRestaurantChange}
              />
            </div>

            <div className="settings-field">
              <label>Closing Time</label>
              <input
                type="time"
                name="closingTime"
                value={restaurant.closingTime}
                onChange={handleRestaurantChange}
              />
            </div>

          </div>
        </section>

        {/* Billing Settings */}
        <section className="settings-section">

          <h2>
            <Receipt size={21} />
            Billing & Tax Settings
          </h2>

          <div className="settings-grid">

            <div className="settings-field">
              <label>GST Percentage (%)</label>
              <input
                type="number"
                name="gst"
                min="0"
                max="100"
                step="0.01"
                value={restaurant.gst}
                onChange={handleRestaurantChange}
              />
            </div>

            <div className="settings-field">
              <label>Service Charge (%)</label>
              <input
                type="number"
                name="serviceCharge"
                min="0"
                max="100"
                step="0.01"
                value={restaurant.serviceCharge}
                onChange={handleRestaurantChange}
              />
            </div>

          </div>
        </section>

        {/* Notifications */}
        <section className="settings-section">

          <h2>
            <Bell size={21} />
            Notification Preferences
          </h2>

          <div className="notification-settings">

            <label>
              <div>
                <strong>New Order Notifications</strong>
                <p>Receive notifications when a new order arrives.</p>
              </div>

              <input
                type="checkbox"
                name="newOrders"
                checked={notifications.newOrders}
                onChange={handleNotificationChange}
              />
            </label>

            <label>
              <div>
                <strong>Reservation Notifications</strong>
                <p>Receive notifications for new reservations.</p>
              </div>

              <input
                type="checkbox"
                name="reservations"
                checked={notifications.reservations}
                onChange={handleNotificationChange}
              />
            </label>

            <label>
              <div>
                <strong>Email Notifications</strong>
                <p>Receive restaurant updates through email.</p>
              </div>

              <input
                type="checkbox"
                name="emailNotifications"
                checked={notifications.emailNotifications}
                onChange={handleNotificationChange}
              />
            </label>

          </div>
        </section>

        {/* Save Button */}
        <button
          type="submit"
          className="settings-save-btn"
          disabled={saving}
        >
          <Save size={19} />
          {saving ? "Saving..." : "Save Settings"}
        </button>

      </form>
    </div>
  );
}

export default SettingsPage;