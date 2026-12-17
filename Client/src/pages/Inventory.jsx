import { useState, useEffect, useCallback } from "react";

import {
  Package,
  AlertTriangle,
  Plus,
  Trash2,
  Boxes,
  RefreshCw,
} from "lucide-react";

import API from "../services/api";

import "../styles/Inventory.css";

function Inventory() {
  const [inventory, setInventory] = useState([]);

  const [newItem, setNewItem] = useState({
    name: "",
    category: "Vegetables",
    quantity: "",
    unit: "kg",
    minimumStock: 5,
    unitCost: "",
    supplier: "",
  });

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingItem, setUpdatingItem] = useState(null);

  // Authentication
  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in to access Inventory Management.");
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Fetch Inventory
  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/inventory",
        getAuthConfig()
      );

      setInventory(response.data.items || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to fetch inventory."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Loading
  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  // Handle Form Changes
  const handleChange = (e) => {
    setNewItem({
      ...newItem,
      [e.target.name]: e.target.value,
    });
  };

  // Add Inventory Item
  const addItem = async (e) => {
    e.preventDefault();

    try {
      setAdding(true);
      setError("");
      setSuccess("");

      const payload = {
        name: newItem.name.trim(),
        category: newItem.category,
        quantity: Number(newItem.quantity),
        unit: newItem.unit,
        minimumStock: Number(newItem.minimumStock),
        unitCost: Number(newItem.unitCost),
        supplier: newItem.supplier.trim(),
      };

      const response = await API.post(
        "/inventory",
        payload,
        getAuthConfig()
      );

      setInventory((previous) => [
        response.data.item,
        ...previous,
      ]);

      setNewItem({
        name: "",
        category: "Vegetables",
        quantity: "",
        unit: "kg",
        minimumStock: 5,
        unitCost: "",
        supplier: "",
      });

      setSuccess("Inventory item added successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to add inventory item."
      );
    } finally {
      setAdding(false);
    }
  };

  // Update Stock
  const updateStock = async (id, action) => {
    try {
      setUpdatingItem(id);
      setError("");
      setSuccess("");

      const response = await API.patch(
        `/inventory/${id}/stock`,
        {
          action,
          quantity: 1,
        },
        getAuthConfig()
      );

      setInventory((previous) =>
        previous.map((item) =>
          item._id === id
            ? response.data.item
            : item
        )
      );

      setSuccess("Stock updated successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to update stock."
      );
    } finally {
      setUpdatingItem(null);
    }
  };

  // Delete Inventory Item
  const deleteItem = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this inventory item?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      await API.delete(
        `/inventory/${id}`,
        getAuthConfig()
      );

      setInventory((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setSuccess("Inventory item deleted successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to delete inventory item."
      );
    }
  };

  // Inventory Statistics
  const lowStock = inventory.filter(
    (item) => item.quantity <= item.minimumStock
  );

  const outOfStock = inventory.filter(
    (item) => item.quantity === 0
  );

  const totalValue = inventory.reduce(
    (total, item) =>
      total + item.quantity * item.unitCost,
    0
  );

  return (
    <div className="inventory-page">

      {/* Header */}
      <header className="inventory-header">

        <div>
          <h2>
            Dine<span>Flow</span>
          </h2>

          <p>Inventory Management</p>
        </div>

        <span className="inventory-badge">
          Admin Panel
        </span>

      </header>

      <main className="inventory-main">

        {/* Page Heading */}
        <div className="inventory-title">

          <h1>Inventory Management</h1>

          <p>
            Monitor and manage restaurant stock.
          </p>

        </div>

        {/* Messages */}
        {error && (
          <div className="inventory-error">
            {error}
          </div>
        )}

        {success && (
          <div className="inventory-success">
            {success}
          </div>
        )}

        {/* Refresh */}
        <button
          className="inventory-refresh"
          onClick={fetchInventory}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh Inventory
        </button>

        {/* Statistics */}
        <section className="inventory-stats">

          <div className="inventory-stat-card">

            <Package />

            <h2>{inventory.length}</h2>

            <p>Total Items</p>

          </div>

          <div className="inventory-stat-card">

            <AlertTriangle />

            <h2>{lowStock.length}</h2>

            <p>Low Stock Items</p>

          </div>

          <div className="inventory-stat-card">

            <Boxes />

            <h2>
              ₹{totalValue.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h2>

            <p>Total Stock Value</p>

          </div>

        </section>

        {/* Out of Stock Warning */}
        {outOfStock.length > 0 && (
          <div className="inventory-error">
            <AlertTriangle size={19} />

            {outOfStock.length} inventory item(s) are out of stock!
          </div>
        )}

        {/* Add Inventory */}
        <section className="inventory-section">

          <h2>Add Inventory Item</h2>

          <form
            className="inventory-form"
            onSubmit={addItem}
          >

            <input
              type="text"
              name="name"
              placeholder="Item name"
              value={newItem.name}
              onChange={handleChange}
              required
            />

            <select
              name="category"
              value={newItem.category}
              onChange={handleChange}
              required
            >
              <option value="Vegetables">Vegetables</option>
              <option value="Fruits">Fruits</option>
              <option value="Meat">Meat</option>
              <option value="Dairy">Dairy</option>
              <option value="Beverages">Beverages</option>
              <option value="Grains">Grains</option>
              <option value="Spices">Spices</option>
              <option value="Other">Other</option>
            </select>

            <input
              type="number"
              name="quantity"
              min="0"
              step="0.01"
              placeholder="Quantity"
              value={newItem.quantity}
              onChange={handleChange}
              required
            />

            <select
              name="unit"
              value={newItem.unit}
              onChange={handleChange}
              required
            >
              <option value="kg">Kilograms</option>
              <option value="g">Grams</option>
              <option value="litre">Litres</option>
              <option value="ml">Millilitres</option>
              <option value="pieces">Pieces</option>
              <option value="pack">Pack</option>
            </select>

            <input
              type="number"
              name="unitCost"
              min="0"
              step="0.01"
              placeholder="Price per unit (₹)"
              value={newItem.unitCost}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="minimumStock"
              min="0"
              step="0.01"
              placeholder="Minimum Stock"
              value={newItem.minimumStock}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="supplier"
              placeholder="Supplier Name (Optional)"
              value={newItem.supplier}
              onChange={handleChange}
            />

            <button
              type="submit"
              disabled={adding}
            >
              <Plus size={18} />

              {adding ? "Adding..." : "Add Item"}
            </button>

          </form>

        </section>

        {/* Inventory Table */}
        <section className="inventory-section">

          <h2>Inventory Stock</h2>

          {loading ? (

            <p>Loading inventory...</p>

          ) : inventory.length === 0 ? (

            <p>No inventory items found. Add your first item.</p>

          ) : (

            <div className="inventory-table-wrapper">

              <table className="inventory-table">

                <thead>

                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Price / Unit</th>
                    <th>Total Value</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>

                </thead>

                <tbody>

                  {inventory.map((item) => {

                    const isOutOfStock = item.quantity === 0;

                    const isLowStock =
                      item.quantity <= item.minimumStock;

                    return (

                      <tr key={item._id}>

                        <td>{item.name}</td>

                        <td>{item.category}</td>

                        <td>

                          <div className="stock-control">

                            <button
                              type="button"
                              disabled={
                                item.quantity <= 0 ||
                                updatingItem === item._id
                              }
                              onClick={() =>
                                updateStock(item._id, "remove")
                              }
                            >
                              -
                            </button>

                            <span>
                              {item.quantity} {item.unit}
                            </span>

                            <button
                              type="button"
                              disabled={updatingItem === item._id}
                              onClick={() =>
                                updateStock(item._id, "add")
                              }
                            >
                              +
                            </button>

                          </div>

                        </td>

                        <td>
                          ₹{item.unitCost.toFixed(2)}
                        </td>

                        <td>
                          ₹{(
                            item.quantity * item.unitCost
                          ).toFixed(2)}
                        </td>

                        <td>

                          <span
                            className={`stock-status ${
                              isLowStock ? "low" : "available"
                            }`}
                          >
                            {isOutOfStock
                              ? "Out of Stock"
                              : isLowStock
                              ? "Low Stock"
                              : "Available"}
                          </span>

                        </td>

                        <td>

                          <button
                            className="delete-stock"
                            onClick={() => deleteItem(item._id)}
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 size={17} />
                          </button>

                        </td>

                      </tr>

                    );
                  })}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default Inventory;