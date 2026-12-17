
import { useState, useEffect, useCallback } from "react";

import {
  LayoutDashboard,
  Utensils,
  ClipboardList,
  Clock,
  CheckCircle,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

import API from "../services/api";
import { connectSocket } from "../services/socket";

import "../styles/WaiterDashboard.css";

function WaiterDashboard() {
  const [tables, setTables] = useState([]);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const [newOrder, setNewOrder] = useState({
    tableId: "",
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    itemId: "",
    quantity: 1,
    instructions: "",
    paymentMethod: "Cash",
  });

  const [draftItems, setDraftItems] = useState([]);

  // =====================================
  // AUTH CONFIGURATION
  // =====================================

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in to access the Waiter Dashboard.");
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // =====================================
  // RESPONSE NORMALIZER
  // =====================================

  const extractList = (data, keys) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (!data || typeof data !== "object") {
      return [];
    }

    for (const key of keys) {
      if (Array.isArray(data[key])) {
        return data[key];
      }
    }

    if (data.data) {
      return extractList(data.data, keys);
    }

    return [];
  };

  // =====================================
  // SAFE TEXT DISPLAY
  // =====================================

  const displayText = (value, fallback = "N/A") => {
    if (value === null || value === undefined || value === "") {
      return fallback;
    }

    if (typeof value === "object") {
      return (
        value.name ||
        value.tableName ||
        value.specialInstructions ||
        value.instructions ||
        fallback
      );
    }

    return String(value);
  };

  const money = (value) => {
    return Number(value || 0).toFixed(2);
  };

  // =====================================
  // FETCH TABLES
  // =====================================

  const fetchTables = useCallback(async () => {
    const response = await API.get("/tables", getAuthConfig());

    const receivedTables = extractList(response.data, ["tables"]);

    setTables(receivedTables);

    return receivedTables;
  }, []);

  // =====================================
  // FETCH ORDERS
  // =====================================

  const fetchOrders = useCallback(async () => {
    const response = await API.get("/orders", getAuthConfig());

    console.log("Waiter Orders Response:", response.data);

    const receivedOrders = extractList(response.data, ["orders"]);

    setOrders(receivedOrders);

    return receivedOrders;
  }, []);

  // =====================================
  // FETCH MENU ITEMS
  // =====================================

  const fetchMenuItems = useCallback(async () => {
    const response = await API.get("/menu");

    const receivedItems = extractList(response.data, [
      "menuItems",
      "items",
    ]);

    setMenuItems(receivedItems);

    return receivedItems;
  }, []);

  // =====================================
  // LOAD DASHBOARD
  // =====================================

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        fetchTables(),
        fetchOrders(),
        fetchMenuItems(),
      ]);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchTables, fetchOrders, fetchMenuItems]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // =====================================
  // UPDATE ORDER STATE
  // =====================================

  const updateOrderInState = useCallback((receivedOrder) => {
    if (!receivedOrder?._id) return;

    setOrders((previousOrders) => {
      const exists = previousOrders.some(
        (order) => order._id === receivedOrder._id
      );

      if (exists) {
        return previousOrders.map((order) =>
          order._id === receivedOrder._id
            ? { ...order, ...receivedOrder }
            : order
        );
      }

      return [receivedOrder, ...previousOrders];
    });
  }, []);

  // =====================================
  // SOCKET.IO
  // =====================================

  useEffect(() => {
    const socket = connectSocket();

    const handleConnect = () => {
      setSocketConnected(true);
    };

    const handleDisconnect = () => {
      setSocketConnected(false);
    };

    const handleNewOrder = (order) => {
      updateOrderInState(order);
      fetchTables().catch(console.error);
      fetchOrders().catch(console.error);
    };

    const handleOrderUpdate = (order) => {
      updateOrderInState(order);
      fetchTables().catch(console.error);
      fetchOrders().catch(console.error);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("newOrder", handleNewOrder);
    socket.on("orderUpdated", handleOrderUpdate);

    if (socket.connected) {
      setSocketConnected(true);
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("newOrder", handleNewOrder);
      socket.off("orderUpdated", handleOrderUpdate);
    };
  }, [fetchTables, fetchOrders, updateOrderInState]);

  // =====================================
  // FORM INPUT
  // =====================================

  const handleChange = (e) => {
    setNewOrder((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // =====================================
  // ADD FOOD TO DRAFT
  // =====================================

  const addDraftItem = () => {
    if (!newOrder.itemId) {
      setError("Please select a food item.");
      return;
    }

    const selectedItem = menuItems.find(
      (item) => item._id === newOrder.itemId
    );

    if (!selectedItem) {
      setError("Selected food item was not found.");
      return;
    }

    const quantity = Number(newOrder.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Enter a valid quantity.");
      return;
    }

    setError("");

    setDraftItems((previous) => {
      const existing = previous.find(
        (item) => item.menuItemId === selectedItem._id
      );

      if (existing) {
        return previous.map((item) =>
          item.menuItemId === selectedItem._id
            ? {
                ...item,
                quantity: item.quantity + quantity,
              }
            : item
        );
      }

      return [
        ...previous,
        {
          menuItemId: selectedItem._id,
          name: selectedItem.name,
          price: Number(selectedItem.price),
          quantity,
        },
      ];
    });

    setNewOrder((previous) => ({
      ...previous,
      itemId: "",
      quantity: 1,
    }));
  };

  // =====================================
  // REMOVE DRAFT ITEM
  // =====================================

  const removeDraftItem = (id) => {
    setDraftItems((previous) =>
      previous.filter((item) => item.menuItemId !== id)
    );
  };

  // =====================================
  // DRAFT TOTAL
  // =====================================

  const draftTotal = draftItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // =====================================
  // CREATE ORDER
  // =====================================

  const addOrder = async (e) => {
    e.preventDefault();

    try {
      setCreatingOrder(true);
      setError("");
      setSuccess("");

      if (draftItems.length === 0) {
        throw new Error("Please add at least one food item.");
      }

      const availableTable = tables.find(
        (table) =>
          table._id === newOrder.tableId &&
          table.status === "Available"
      );

      if (!availableTable) {
        throw new Error("Please select an available table.");
      }

      const response = await API.post(
        "/orders",
        {
          customer: {
            name: newOrder.customerName,
            phone: newOrder.customerPhone,
            email: newOrder.customerEmail,
          },

          tableId: newOrder.tableId,

          items: draftItems.map((item) => ({
            menuItem: item.menuItemId,
            quantity: item.quantity,
          })),

          paymentMethod: newOrder.paymentMethod,

          specialInstructions: newOrder.instructions,
        },
        getAuthConfig()
      );

      const createdOrder =
        response.data.order ||
        response.data.data?.order ||
        response.data;

      if (createdOrder?._id) {
        updateOrderInState(createdOrder);
      }

      setSuccess("Order created successfully!");

      setNewOrder({
        tableId: "",
        customerName: "",
        customerPhone: "",
        customerEmail: "",
        itemId: "",
        quantity: 1,
        instructions: "",
        paymentMethod: "Cash",
      });

      setDraftItems([]);

      await Promise.all([fetchTables(), fetchOrders()]);
    } catch (err) {
      console.error("Create order error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create order."
      );
    } finally {
      setCreatingOrder(false);
    }
  };

  // =====================================
  // UPDATE ORDER STATUS
  // =====================================

  const updateOrderStatus = async (id, status) => {
    try {
      setUpdatingOrder(id);
      setError("");
      setSuccess("");

      const response = await API.patch(
        `/orders/${id}/status`,
        {
          orderStatus: status,
        },
        getAuthConfig()
      );

      const updatedOrder =
        response.data.order ||
        response.data.data?.order ||
        response.data;

      if (updatedOrder?._id) {
        updateOrderInState(updatedOrder);
      }

      setSuccess("Order status updated successfully!");

      await Promise.all([fetchTables(), fetchOrders()]);
    } catch (err) {
      console.error("Update order error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update order status."
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  // =====================================
  // STATISTICS
  // =====================================

  const availableTables = tables.filter(
    (table) => table.status === "Available"
  ).length;

  const occupiedTables = tables.filter(
    (table) => table.status === "Occupied"
  ).length;

  const activeOrders = orders.filter(
    (order) =>
      !["Served", "Cancelled"].includes(order.orderStatus)
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.orderStatus === "Pending"
  ).length;

  // =====================================
  // UI
  // =====================================

  return (
    <div className="waiter-dashboard">
      <main className="waiter-main">

        <header className="waiter-topbar">
          <div>
            <h1>Waiter Dashboard</h1>
            <p>Manage tables and customer orders.</p>
          </div>

          <span className="waiter-badge">Waiter</span>
        </header>

        <div className="waiter-connection">
          <span style={{ color: socketConnected ? "#22c55e" : "#f59e0b" }}>
            {socketConnected ? "● Live Connection" : "● Connecting..."}
          </span>

          <button onClick={loadDashboard} disabled={loading}>
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && <div className="waiter-error">{error}</div>}

        {success && <div className="waiter-success">{success}</div>}

        {loading && <p>Loading dashboard...</p>}

        <section className="waiter-stats" id="overview">
          <div className="waiter-stat-card">
            <Utensils />
            <h2>{tables.length}</h2>
            <p>Total Tables</p>
          </div>

          <div className="waiter-stat-card">
            <CheckCircle />
            <h2>{availableTables}</h2>
            <p>Available Tables</p>
          </div>

          <div className="waiter-stat-card">
            <Utensils />
            <h2>{occupiedTables}</h2>
            <p>Occupied Tables</p>
          </div>

          <div className="waiter-stat-card">
            <ClipboardList />
            <h2>{orders.length}</h2>
            <p>Total Orders</p>
          </div>

          <div className="waiter-stat-card">
            <Clock />
            <h2>{pendingOrders}</h2>
            <p>Pending Orders</p>
          </div>

          <div className="waiter-stat-card">
            <LayoutDashboard />
            <h2>{activeOrders}</h2>
            <p>Active Orders</p>
          </div>
        </section>

        {/* RESTAURANT TABLES */}

        <section className="waiter-section" id="tables">
          <h2>Restaurant Tables</h2>

          {loading ? (
            <p>Loading tables...</p>
          ) : tables.length === 0 ? (
            <p>No restaurant tables found.</p>
          ) : (
            <div className="waiter-table-grid">
              {tables.map((table) => (
                <div className="waiter-table-card" key={table._id}>
                  <h3>{displayText(table.name)}</h3>
                  <p>{table.seats} Seats</p>

                  <span
                    className={`table-status ${String(
                      table.status || "Available"
                    ).toLowerCase()}`}
                  >
                    {displayText(table.status, "Available")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* CREATE NEW ORDER */}

        <section className="waiter-section" id="new-order">
          <h2>Create New Order</h2>

          <form className="waiter-order-form" onSubmit={addOrder}>
            <h3>Customer Details</h3>

            <input
              type="text"
              name="customerName"
              placeholder="Customer Name"
              value={newOrder.customerName}
              onChange={handleChange}
              required
            />

            <input
              type="tel"
              name="customerPhone"
              placeholder="10-digit Phone Number"
              value={newOrder.customerPhone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              required
            />

            <input
              type="email"
              name="customerEmail"
              placeholder="Email Address (Optional)"
              value={newOrder.customerEmail}
              onChange={handleChange}
            />

            <h3>Select Table</h3>

            <select
              name="tableId"
              value={newOrder.tableId}
              onChange={handleChange}
              required
            >
              <option value="">Select Available Table</option>

              {tables
                .filter((table) => table.status === "Available")
                .map((table) => (
                  <option key={table._id} value={table._id}>
                    {displayText(table.name)} ({table.seats} Seats)
                  </option>
                ))}
            </select>

            <h3>Add Food Items</h3>

            <select
              name="itemId"
              value={newOrder.itemId}
              onChange={handleChange}
            >
              <option value="">Select Food Item</option>

              {menuItems
                .filter((item) => item.isAvailable !== false)
                .map((item) => (
                  <option key={item._id} value={item._id}>
                    {displayText(item.name)} - ₹{money(item.price)}
                  </option>
                ))}
            </select>

            <input
              type="number"
              name="quantity"
              min="1"
              value={newOrder.quantity}
              onChange={handleChange}
              placeholder="Quantity"
            />

            <button type="button" onClick={addDraftItem}>
              <Plus size={17} />
              Add Food Item
            </button>

            {draftItems.length > 0 && (
              <div className="waiter-draft-items">
                <h3>Selected Items</h3>

                {draftItems.map((item) => (
                  <div
                    key={item.menuItemId}
                    className="waiter-draft-item"
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>

                    <strong>
                      ₹{money(item.price * item.quantity)}
                    </strong>

                    <button
                      type="button"
                      onClick={() => removeDraftItem(item.menuItemId)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}

                <h3>Order Subtotal: ₹{money(draftTotal)}</h3>
              </div>
            )}

            <h3>Special Instructions</h3>

            <input
              type="text"
              name="instructions"
              placeholder="Less spicy, extra cheese, etc."
              value={newOrder.instructions}
              onChange={handleChange}
            />

            <h3>Payment Method</h3>

            <select
              name="paymentMethod"
              value={newOrder.paymentMethod}
              onChange={handleChange}
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>

            <button type="submit" disabled={creatingOrder}>
              <Plus size={17} />
              {creatingOrder ? "Creating Order..." : "Create Order"}
            </button>
          </form>
        </section>

        {/* CUSTOMER ORDERS */}

        <section className="waiter-section" id="orders">
          <h2>Customer Orders</h2>

          {loading ? (
            <p>Loading orders...</p>
          ) : orders.length === 0 ? (
            <p>No customer orders found.</p>
          ) : (
            <div className="waiter-orders">
              {orders.map((order) => (
                <div
                  className="waiter-order-card"
                  key={order._id || order.orderNumber}
                >
                  <div>
                    <h3>
                      Order #{displayText(order.orderNumber, "New")}
                    </h3>

                    <p>
                      {displayText(order.tableName, "Not Assigned")}
                    </p>

                    <p>
                      <strong>Customer:</strong>{" "}
                      {displayText(order.customer?.name || order.customer)}
                    </p>

                    <p>
                      <strong>Phone:</strong>{" "}
                      {displayText(order.customer?.phone)}
                    </p>

                    <p><strong>Items:</strong></p>

                    {(Array.isArray(order.items) ? order.items : []).map(
                      (item, index) => (
                        <p key={item._id || index}>
                          {displayText(item.name, "Item")} × {item.quantity || 1}
                        </p>
                      )
                    )}

                    <p>
                      <strong>Instructions:</strong>{" "}
                      {displayText(order.specialInstructions, "None")}
                    </p>

                    <p>
                      <strong>Total:</strong> ₹{money(order.totalAmount)}
                    </p>

                    <span
                      className={`order-status ${String(
                        order.orderStatus || "Pending"
                      ).toLowerCase()}`}
                    >
                      {displayText(order.orderStatus, "Pending")}
                    </span>
                  </div>

                  <select
                    value={order.orderStatus || "Pending"}
                    disabled={
                      !order._id ||
                      updatingOrder === order._id ||
                      ["Cancelled", "Served"].includes(order.orderStatus)
                    }
                    onChange={(e) =>
                      updateOrderStatus(order._id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Ready">Ready</option>
                    <option value="Served">Served</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  {updatingOrder === order._id && <p>Updating...</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default WaiterDashboard;