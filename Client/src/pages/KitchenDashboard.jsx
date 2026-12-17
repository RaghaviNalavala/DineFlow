import { useState, useEffect } from "react";

import {
  ChefHat,
  Clock,
  CheckCircle,
  ClipboardList,
  Flame,
  RefreshCw,
} from "lucide-react";

import API from "../services/api";
import { connectSocket } from "../services/socket";

import "../styles/KitchenDashboard.css";

// Safely convert special instructions into text
const getInstructions = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object") {
    return (
      value.specialInstructions ||
      value.instructions ||
      value.text ||
      ""
    );
  }

  return String(value);
};

function KitchenDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);

  // Convert backend order into dashboard format
  const normalizeOrder = (order) => ({
    id: order._id || order.id,
    orderNumber: order.orderNumber || order.id,
    tableName:
      order.tableName ||
      order.table?.name ||
      "Not Assigned",
    items: Array.isArray(order.items) ? order.items : [],
    instructions: getInstructions(
      order.specialInstructions || order.instructions
    ),
    status: order.orderStatus || order.status || "Pending",
    time: order.createdAt
      ? new Date(order.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "",
  });

  // Fetch Kitchen Orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to access the Kitchen Dashboard.");
      }

      const response = await API.get("/kitchen/orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const receivedOrders = response.data.orders || [];

      setOrders(receivedOrders.map(normalizeOrder));

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to fetch kitchen orders."
      );
    } finally {
      setLoading(false);
    }
  };

  // Update Existing Order in State
  const updateOrderInState = (receivedOrder) => {
    if (!receivedOrder?._id && !receivedOrder?.id) {
      return;
    }

    const updatedOrder = normalizeOrder(receivedOrder);

    setOrders((previousOrders) => {
      const exists = previousOrders.some(
        (order) => order.id === updatedOrder.id
      );

      if (exists) {
        return previousOrders.map((order) =>
          order.id === updatedOrder.id
            ? updatedOrder
            : order
        );
      }

      return [updatedOrder, ...previousOrders];
    });
  };

  // Socket.IO Real-Time Connection
  useEffect(() => {
    const socket = connectSocket();

    const handleConnect = () => {
      setSocketConnected(true);
    };

    const handleDisconnect = () => {
      setSocketConnected(false);
    };

    const handleNewOrder = (order) => {
      console.log("New Kitchen Order:", order);
      updateOrderInState(order);
    };

    const handleOrderUpdate = (order) => {
      console.log("Kitchen Order Updated:", order);
      updateOrderInState(order);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("newOrder", handleNewOrder);
    socket.on("kitchenOrderUpdated", handleOrderUpdate);

    if (socket.connected) {
      setSocketConnected(true);
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("newOrder", handleNewOrder);
      socket.off("kitchenOrderUpdated", handleOrderUpdate);
    };
  }, []);

  // Initial API Request
  useEffect(() => {
    fetchOrders();
  }, []);

  // Update Kitchen Order Status
  const updateStatus = async (id, status) => {
    try {
      setUpdatingOrder(id);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await API.patch(
        `/kitchen/orders/${id}/status`,
        {
          orderStatus: status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.order) {
        updateOrderInState(response.data.order);
      } else {
        await fetchOrders();
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to update order status."
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  // Order Statistics
  const pending = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const preparing = orders.filter(
    (order) => order.status === "Preparing"
  ).length;

  const ready = orders.filter(
    (order) => order.status === "Ready"
  ).length;

  return (
    <div className="kitchen-dashboard">

      {/* Header */}
      <header className="kitchen-header">
        <div>
          <h2>
            Dine<span>Flow</span>
          </h2>
          <p>Kitchen Management Panel</p>
        </div>

        <div className="kitchen-role">
          <ChefHat size={20} />
          Kitchen Staff
        </div>
      </header>

      <main className="kitchen-main">

        {/* Welcome */}
        <section className="kitchen-welcome">
          <div>
            <h1>Kitchen Dashboard</h1>
            <p>
              Manage and prepare incoming restaurant orders.
            </p>
          </div>

          <ChefHat size={55} />
        </section>

        {/* Connection Status */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "20px",
            color: socketConnected ? "#22c55e" : "#f59e0b",
          }}
        >
          <span>
            {socketConnected
              ? "● Live Connection"
              : "● Connecting..."}
          </span>

          <button
            onClick={fetchOrders}
            disabled={loading}
            style={{
              background: "transparent",
              border: "none",
              color: "inherit",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div
            style={{
              background: "#7f1d1d",
              color: "#fecaca",
              padding: "14px",
              borderRadius: "8px",
              marginBottom: "20px",
            }}
          >
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="kitchen-stats">

          <div className="kitchen-stat-card">
            <ClipboardList />
            <h2>{orders.length}</h2>
            <p>Total Orders</p>
          </div>

          <div className="kitchen-stat-card">
            <Clock />
            <h2>{pending}</h2>
            <p>Pending Orders</p>
          </div>

          <div className="kitchen-stat-card">
            <Flame />
            <h2>{preparing}</h2>
            <p>Preparing Orders</p>
          </div>

          <div className="kitchen-stat-card">
            <CheckCircle />
            <h2>{ready}</h2>
            <p>Ready Orders</p>
          </div>

        </section>

        {/* Incoming Orders */}
        <section className="kitchen-orders-section">

          <h2>Incoming Orders</h2>

          {loading ? (

            <p>Loading kitchen orders...</p>

          ) : (

            <div className="kitchen-orders">

              {orders.length > 0 ? (

                orders.map((order) => (

                  <div
                    className="kitchen-order-card"
                    key={order.id}
                  >

                    {/* Order Header */}
                    <div className="kitchen-order-top">

                      <div>
                        <h3>
                          Order #{order.orderNumber}
                        </h3>

                        <p>
  {typeof order.tableName === "string"
    ? order.tableName
    : order.tableName?.name || "Not Assigned"}
</p>
                      </div>

                      <span
                        className={`kitchen-status ${
                          order.status.toLowerCase()
                        }`}
                      >
                        {order.status}
                      </span>

                    </div>

                    {/* Order Details */}
                    <div className="kitchen-order-details">

                      <h4>Food Items</h4>

                      {order.items.map((item, index) => (
                        <p key={item._id || index}>
                          • {item.name} × {item.quantity}
                        </p>
                      ))}

                      <div className="kitchen-instructions">

                        <strong>
                          Special Instructions:
                        </strong>

                        <p>
                          {order.instructions ||
                            "No special instructions"}
                        </p>

                      </div>

                      <p className="kitchen-time">
                        <Clock size={15} />
                        {order.time}
                      </p>

                    </div>

                    {/* Update Order Status */}
                    <div className="kitchen-actions">

                      <select
                        value={order.status}
                        disabled={updatingOrder === order.id}
                        onChange={(e) =>
                          updateStatus(
                            order.id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Pending">
                          Pending
                        </option>

                        <option value="Preparing">
                          Preparing
                        </option>

                        <option value="Ready">
                          Ready
                        </option>

                        <option value="Served">
                          Served
                        </option>
                      </select>

                      {updatingOrder === order.id && (
                        <span>Updating...</span>
                      )}

                    </div>

                  </div>

                ))

              ) : (

                <p className="no-kitchen-orders">
                  No incoming orders.
                </p>

              )}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default KitchenDashboard;