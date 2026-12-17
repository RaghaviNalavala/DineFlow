
import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  Trash2,
  Edit,
  Utensils,
  IndianRupee,
  CheckCircle,
} from "lucide-react";

import API from "../services/api";
import "../styles/AdminMenuManagement.css";

function AdminMenuManagement() {
  const emptyForm = {
    name: "",
    category: "Indian",
    price: "",
    description: "",
  };

  const [menuItems, setMenuItems] = useState([]);
  const [formData, setFormData] = useState(emptyForm);

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Authentication headers
  const getConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // =====================================
  // FETCH ALL MENU ITEMS
  // =====================================

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/menu/admin/all",
        getConfig()
      );

      const items = response.data.menuItems || [];

      setMenuItems(items);
    } catch (err) {
      console.error("Fetch Menu Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load menu items. Please check your login."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuItems();
  }, []);

  // =====================================
  // STATISTICS
  // =====================================

  const totalItems = menuItems.length;

  const availableItems = menuItems.filter(
    (item) => item.isAvailable
  ).length;

  const unavailableItems = totalItems - availableItems;

  // =====================================
  // FORM INPUT
  // =====================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // =====================================
  // ADD / UPDATE MENU ITEM
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const itemData = {
      name: formData.name.trim(),
      category: formData.category,
      price: Number(formData.price),
      description: formData.description.trim(),
    };

    if (
      !itemData.name ||
      !itemData.description ||
      !Number.isFinite(itemData.price) ||
      itemData.price <= 0
    ) {
      alert("Please enter valid menu details.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await API.put(
          `/menu/${editingId}`,
          itemData,
          getConfig()
        );

        alert("Menu item updated successfully!");
      } else {
        await API.post(
          "/menu",
          itemData,
          getConfig()
        );

        alert("Menu item added successfully!");
      }

      setFormData(emptyForm);
      setEditingId(null);

      await fetchMenuItems();
    } catch (err) {
      console.error("Save Menu Error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to save menu item."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // EDIT MENU ITEM
  // =====================================

  const editItem = (item) => {
    setEditingId(item._id);

    setFormData({
      name: item.name,
      category: item.category,
      price: String(item.price),
      description: item.description,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================
  // CANCEL EDIT
  // =====================================

  const cancelEdit = () => {
    setEditingId(null);
    setFormData(emptyForm);
  };

  // =====================================
  // DELETE MENU ITEM
  // =====================================

  const deleteItem = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this menu item?"
    );

    if (!confirmed) return;

    try {
      await API.delete(
        `/menu/${id}`,
        getConfig()
      );

      if (editingId === id) {
        cancelEdit();
      }

      alert("Menu item deleted successfully!");

      await fetchMenuItems();
    } catch (err) {
      console.error("Delete Menu Error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to delete menu item."
      );
    }
  };

  // =====================================
  // TOGGLE AVAILABILITY
  // =====================================

  const toggleAvailability = async (item) => {
    try {
      await API.put(
        `/menu/${item._id}`,
        {
          isAvailable: !item.isAvailable,
        },
        getConfig()
      );

      await fetchMenuItems();
    } catch (err) {
      console.error("Availability Error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to update availability."
      );
    }
  };

  // =====================================
  // SEARCH AND CATEGORY FILTER
  // =====================================

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" ||
      item.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // =====================================
  // UI
  // =====================================

  return (
    <div className="admin-menu-page">

      {/* Header */}
      <div className="admin-menu-header">
        <div>
          <h1>Menu Management</h1>
          <p>Add, edit and manage your restaurant dishes.</p>
        </div>

        <div className="admin-menu-header-icon">
          <Utensils size={30} />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="admin-menu-error">
          {error}

          <button onClick={fetchMenuItems}>
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="admin-menu-stats">

        <div className="admin-menu-stat-card">
          <Utensils size={25} />
          <h3>Total Menu Items</h3>
          <h2>{totalItems}</h2>
        </div>

        <div className="admin-menu-stat-card">
          <CheckCircle size={25} />
          <h3>Available Items</h3>
          <h2>{availableItems}</h2>
        </div>

        <div className="admin-menu-stat-card">
          <IndianRupee size={25} />
          <h3>Unavailable Items</h3>
          <h2>{unavailableItems}</h2>
        </div>

      </div>

      {/* Add / Edit Form */}
      <div className="admin-menu-section">

        <h2>
          <Plus size={21} />

          {editingId
            ? "Edit Menu Item"
            : "Add New Menu Item"}
        </h2>

        <form
          className="admin-menu-form"
          onSubmit={handleSubmit}
        >

          <input
            type="text"
            name="name"
            placeholder="Food Item Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="Indian">Indian</option>
            <option value="Burgers">Burgers</option>
            <option value="Pizza">Pizza</option>
            <option value="Drinks">Drinks</option>
            <option value="Desserts">Desserts</option>
          </select>

          <input
            type="number"
            name="price"
            placeholder="Price (₹)"
            min="0.01"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Food Description"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <div className="admin-menu-form-actions">

            <button
              type="submit"
              className="menu-submit-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Update Item"
                : "Add Item"}
            </button>

            {editingId && (
              <button
                type="button"
                className="menu-cancel-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

      </div>

      {/* Menu Items */}
      <div className="admin-menu-section">

        <div className="admin-menu-list-header">

          <h2>All Menu Items</h2>

          <div className="admin-menu-filters">

            <div className="admin-menu-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search food..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value)
              }
            >
              <option value="All">All Categories</option>
              <option value="Indian">Indian</option>
              <option value="Burgers">Burgers</option>
              <option value="Pizza">Pizza</option>
              <option value="Drinks">Drinks</option>
              <option value="Desserts">Desserts</option>
            </select>

          </div>

        </div>

        <div className="admin-menu-table-wrapper">

          <table className="admin-menu-table">

            <thead>
              <tr>
                <th>Food Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="5" className="admin-menu-empty">
                    Loading menu items...
                  </td>
                </tr>
              ) : filteredItems.length > 0 ? (

                filteredItems.map((item) => (

                  <tr key={item._id}>

                    <td>
                      <div className="admin-menu-food">
                        <strong>{item.name}</strong>
                        <span>{item.description}</span>
                      </div>
                    </td>

                    <td>{item.category}</td>

                    <td>
                      ₹{Number(item.price).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <button
                        type="button"
                        className={`menu-availability ${
                          item.isAvailable
                            ? "available"
                            : "unavailable"
                        }`}
                        onClick={() =>
                          toggleAvailability(item)
                        }
                      >
                        {item.isAvailable
                          ? "Available"
                          : "Unavailable"}
                      </button>
                    </td>

                    <td>
                      <div className="admin-menu-actions">

                        <button
                          type="button"
                          className="menu-edit-btn"
                          onClick={() => editItem(item)}
                          title="Edit Item"
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          type="button"
                          className="menu-delete-btn"
                          onClick={() =>
                            deleteItem(item._id)
                          }
                          title="Delete Item"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="5" className="admin-menu-empty">
                    No menu items found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default AdminMenuManagement;
