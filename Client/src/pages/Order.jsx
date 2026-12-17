import { useState, useEffect, useCallback } from "react";
import {
  ClipboardList,
  RefreshCw,
  Search,
  Clock,
  CheckCircle,
  XCircle,
  ChefHat,
} from "lucide-react";

import API from "../services/api";
import "../styles/Orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  const getText = (value, fallback = "N/A") => {
    if (value === null || value === undefined || value === "") {
      return fallback;
    }

    if (typeof value === "object") {
      return value.name || value.tableName || fallback;
    }

    return String(value);
  };

  const money = (value) => Number(value || 0).toFixed(2);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/orders");

      const data = response.data;
console.log("Orders API Response:", data);
      const orderList = Array.isArray(data)
        ? data
        : data.orders || data.data?.orders || data.data || [];

      setOrders(Array.isArray(orderList) ? orderList : []);
    } catch (err) {
      console.error("Orders fetch error:", err);
      setError(
        err.response?.data?.message || "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId, newStatus) => {
    try {
      await API.patch(`/orders/${orderId}/status`, {
        orderStatus: newStatus,
      });

      await fetchOrders();
      alert("Order status updated successfully!");
    } catch (err) {
      console.error("Status update error:", err);
      alert(
        err.response?.data?.message || "Failed to update order status."
      );
    }
  };

  const filteredOrders = orders.filter((order) => {
    const customer = getText(order.customer?.name || order.customer);
    const orderNumber = getText(order.orderNumber);
    const table = getText(order.tableName);

    const matchesSearch = `${customer} ${orderNumber} ${table}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || order.orderStatus === filter;

    return matchesSearch && matchesFilter;
  });

  const getStatusClass = (status) => {
    return String(status || "Pending")
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  return (
    <div className="orders-page">

      <div className="orders-header">
        <div>
          <h1>
            <ClipboardList size={28} />
            Orders Management
          </h1>
          <p>View and manage restaurant orders.</p>
        </div>

        <button className="orders-refresh" onClick={fetchOrders}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="orders-stats">

        <div className="order-stat-card">
          <ClipboardList />
          <div>
            <h3>{orders.length}</h3>
            <p>Total Orders</p>
          </div>
        </div>

        <div className="order-stat-card">
          <Clock />
          <div>
            <h3>
              {orders.filter((o) => o.orderStatus === "Pending").length}
            </h3>
            <p>Pending</p>
          </div>
        </div>

        <div className="order-stat-card">
          <ChefHat />
          <div>
            <h3>
              {orders.filter((o) => o.orderStatus === "Preparing").length}
            </h3>
            <p>Preparing</p>
          </div>
        </div>

        <div className="order-stat-card">
          <CheckCircle />
          <div>
            <h3>
              {orders.filter((o) => o.orderStatus === "Served").length}
            </h3>
            <p>Served</p>
          </div>
        </div>

      </div>

      <div className="orders-toolbar">

        <div className="orders-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search order, customer or table..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Orders</option>
          <option value="Pending">Pending</option>
          <option value="Preparing">Preparing</option>
          <option value="Ready">Ready</option>
          <option value="Served">Served</option>
          <option value="Cancelled">Cancelled</option>
        </select>

      </div>

      {loading ? (
        <div className="orders-message">Loading orders...</div>
      ) : error ? (
        <div className="orders-message error">{error}</div>
      ) : filteredOrders.length === 0 ? (
        <div className="orders-message">
          <ClipboardList size={40} />
          <h3>No Orders Found</h3>
          <p>Orders will appear here when customers place them.</p>
        </div>
      ) : (

        <div className="orders-list">

          {filteredOrders.map((order) => (

            <div className="order-card" key={order._id || order.id}>

              <div className="order-card-header">

                <div>
                  <h3>
                    Order #{getText(order.orderNumber, "New")}
                  </h3>

                  <span className={`order-status ${getStatusClass(order.orderStatus)}`}>
                    {getText(order.orderStatus, "Pending")}
                  </span>
                </div>

                <h3 className="order-total">
                  ₹{money(order.totalAmount)}
                </h3>

              </div>

              <div className="order-details">

                <p>
                  <strong>Customer:</strong>{" "}
                  {getText(order.customer?.name || order.customer)}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {getText(order.customer?.phone)}
                </p>

                <p>
                  <strong>Table:</strong>{" "}
                  {getText(order.tableName, "Not Assigned")}
                </p>

                <p>
                  <strong>Payment:</strong>{" "}
                  {getText(order.paymentMethod)}
                </p>

              </div>

              <div className="order-items">

                <h4>Ordered Items</h4>

                {(order.items || []).map((item, index) => (

                  <div className="order-item" key={item._id || index}>
                    <span>
                      {getText(item.name, "Item")} × {item.quantity || 1}
                    </span>

                    <span>
                      ₹{money(item.subtotal)}
                    </span>
                  </div>

                ))}

              </div>

              {order.specialInstructions && (
                <p className="order-instructions">
                  <strong>Instructions:</strong>{" "}
                  {getText(
                    order.specialInstructions?.specialInstructions ||
                    order.specialInstructions,
                    ""
                  )}
                </p>
              )}

              <div className="order-actions">

                <label>Update Status:</label>

                <select
                  value={order.orderStatus || "Pending"}
                  onChange={(e) =>
                    updateStatus(order._id, e.target.value)
                  }
                  disabled={
                    !order._id ||
                    order.orderStatus === "Cancelled"
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Preparing">Preparing</option>
                  <option value="Ready">Ready</option>
                  <option value="Served">Served</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default Orders;