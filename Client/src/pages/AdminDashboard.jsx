
import { useState, useEffect, useCallback } from "react";
import "../styles/AdminDashboard.css";
import {
  Utensils,
  ShoppingBag,
  Users,
  TrendingUp,
  IndianRupee,
  Clock,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

import API from "../services/api";

import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    averageOrderValue: 0,
  });

  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [popularDishes, setPopularDishes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // AUTH CONFIGURATION
  // =====================================

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in to access the Admin Dashboard.");
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // =====================================
  // FORMAT CURRENCY
  // =====================================

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  // =====================================
  // FETCH DASHBOARD DATA
  // =====================================

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const config = getAuthConfig();

      const results = await Promise.allSettled([
        API.get("/reports/summary", config),
        API.get("/orders", config),
        API.get("/reservations", config),
      ]);

      // Summary
      if (results[0].status === "fulfilled") {
        const data = results[0].value.data.summary || {};

        setSummary({
          totalOrders: data.totalOrders || 0,
          totalRevenue: data.totalRevenue || 0,
          totalCustomers: data.totalCustomers || 0,
          averageOrderValue: data.averageOrderValue || 0,
        });
      } else {
        console.error("Summary Error:", results[0].reason);
      }

      // Orders
      let receivedOrders = [];

      if (results[1].status === "fulfilled") {
        receivedOrders = results[1].value.data.orders || [];

        setOrders(receivedOrders);
      } else {
        console.error("Orders Error:", results[1].reason);
      }

      // Reservations
      if (results[2].status === "fulfilled") {
        setReservations(
          results[2].value.data.reservations || []
        );
      } else {
        console.error("Reservations Error:", results[2].reason);
      }

      // Calculate popular dishes from orders
      const dishMap = {};

      receivedOrders.forEach((order) => {
        (order.items || []).forEach((item) => {
          const name = item.name || "Unknown Item";

          if (!dishMap[name]) {
            dishMap[name] = {
              name,
              sold: 0,
              revenue: 0,
            };
          }

          dishMap[name].sold += Number(item.quantity || 0);

          dishMap[name].revenue +=
            Number(item.price || 0) *
            Number(item.quantity || 0);
        });
      });

      const popular = Object.values(dishMap)
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 5);

      setPopularDishes(popular);

      if (results.every((result) => result.status === "rejected")) {
        setError("Unable to load dashboard data. Please check your connection.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // =====================================
  // INITIAL LOAD
  // =====================================

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // =====================================
  // PENDING ORDERS
  // =====================================

  const pendingOrders = orders.filter(
    (order) => order.orderStatus === "Pending"
  ).length;

  // =====================================
  // RECENT ORDERS
  // =====================================

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  // =====================================
  // STATISTICS
  // =====================================

  const stats = [
    {
      title: "Total Orders",
      value: summary.totalOrders,
      change: "All recorded orders",
      icon: ShoppingBag,
    },
    {
      title: "Reservations",
      value: reservations.length,
      change: "Total reservations",
      icon: Users,
    },
    {
      title: "Total Revenue",
      value: formatCurrency(summary.totalRevenue),
      change: "Paid orders revenue",
      icon: IndianRupee,
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      change: "Needs attention",
      icon: Clock,
    },
  ];

  // =====================================
  // UI
  // =====================================

  return (
    <div className="admin-dashboard-content">

      {/* Welcome Section */}

      <section className="admin-welcome">
        <div>
          <p>RESTAURANT MANAGEMENT</p>

          <h2>Welcome to DineFlow</h2>

          <span>
            Manage your restaurant operations from one place.
          </span>
        </div>

        <Utensils size={75} />
      </section>

      {/* Refresh and Loading */}

      <div className="admin-dashboard-actions">
        <button
          onClick={fetchDashboardData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh Dashboard"}
        </button>
      </div>

      {/* Error Message */}

      {error && (
        <div className="admin-dashboard-error">
          {error}
        </div>
      )}

      {/* Statistics */}

      <section className="admin-stats">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className="admin-stat-card"
              key={stat.title}
            >
              <div className="stat-top">
                <span>{stat.title}</span>

                <div className="stat-icon">
                  <Icon size={21} />
                </div>
              </div>

              <h2>
                {loading ? "..." : stat.value}
              </h2>

              <p>
                <TrendingUp size={15} />
                {stat.change}
              </p>
            </div>
          );
        })}

      </section>

      {/* Additional Summary */}

      <section className="admin-section">
        <div className="section-title">
          <div>
            <h2>Business Overview</h2>
            <p>Additional restaurant performance details</p>
          </div>
        </div>

        <div className="admin-stats">

          <div className="admin-stat-card">
            <div className="stat-top">
              <span>Total Customers</span>
              <Users size={21} />
            </div>

            <h2>
              {loading ? "..." : summary.totalCustomers}
            </h2>

            <p>Recorded customers</p>
          </div>

          <div className="admin-stat-card">
            <div className="stat-top">
              <span>Average Order Value</span>
              <IndianRupee size={21} />
            </div>

            <h2>
              {loading
                ? "..."
                : formatCurrency(summary.averageOrderValue)}
            </h2>

            <p>Average revenue per order</p>
          </div>

        </div>
      </section>

      {/* Recent Orders */}

      <section className="admin-section">

        <div className="section-title">
          <div>
            <h2>Recent Orders</h2>
            <p>Latest restaurant orders</p>
          </div>
        </div>

        <div className="admin-table-wrapper">

          <table className="admin-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Item</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="5">Loading orders...</td>
                </tr>
              ) : recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="5">No orders found.</td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>{order.orderNumber}</td>

                    <td>
                      {order.customer?.name || "Customer"}
                    </td>

                    <td>
                      {order.items
                        ?.map((item) => item.name)
                        .join(", ") || "No items"}
                    </td>

                    <td>
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td>
                      <span
                        className={`order-status ${
                          order.orderStatus?.toLowerCase()
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </section>

      {/* Popular Dishes */}

      <section className="admin-section">

        <div className="section-title">
          <div>
            <h2>Popular Dishes</h2>
            <p>Best-selling menu items based on recorded orders</p>
          </div>
        </div>

        <div className="popular-dishes">

          {loading ? (
            <p>Loading popular dishes...</p>
          ) : popularDishes.length === 0 ? (
            <p>No dish sales available yet.</p>
          ) : (
            popularDishes.map((dish) => (
              <div
                className="dish-row"
                key={dish.name}
              >
                <div className="dish-icon">
                  <Utensils size={22} />
                </div>

                <div className="dish-info">
                  <h3>{dish.name}</h3>
                  <p>Popular Menu Item</p>
                </div>

                <div className="dish-sales">
                  <h3>{dish.sold} sold</h3>
                  <p>{formatCurrency(dish.revenue)}</p>
                </div>
              </div>
            ))
          )}

        </div>

      </section>

      {/* Dashboard Status */}

      <section className="admin-summary">
        <div>
          <CheckCircle size={24} />

          <h3>
            {loading
              ? "Loading Dashboard..."
              : "Dashboard is Ready!"}
          </h3>

          <p>
            Your DineFlow restaurant management workspace.
          </p>
        </div>
      </section>

    </div>
  );
}

export default AdminDashboard;