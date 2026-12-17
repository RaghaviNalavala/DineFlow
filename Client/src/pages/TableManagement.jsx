import { useState, useEffect } from "react";

import {
  Plus,
  Trash2,
  Armchair,
  Users,
  CheckCircle,
  Clock,
  Search,
} from "lucide-react";

import API from "../services/api";
import "../styles/TableManagement.css";

function TableManagement() {
  const [tables, setTables] = useState([]);

  const [newTable, setNewTable] = useState({
    name: "",
    seats: "",
    location: "Indoor",
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  // Fetch tables
  const fetchTables = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/tables",
        getAuthConfig()
      );

      const data = response.data.tables || response.data;

      setTables(Array.isArray(data) ? data : []);

    } catch (err) {
      console.error("Fetch tables error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to fetch restaurant tables."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  // Statistics
  const totalTables = tables.length;

  const availableTables = tables.filter(
    (table) => table.status === "Available"
  ).length;

  const occupiedTables = tables.filter(
    (table) => table.status === "Occupied"
  ).length;

  const reservedTables = tables.filter(
    (table) => table.status === "Reserved"
  ).length;

  // Input changes
  const handleInputChange = (e) => {
    setNewTable((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // Add table
  const addTable = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: newTable.name.trim(),
        seats: Number(newTable.seats),
        location: newTable.location,
      };

      const response = await API.post(
        "/tables",
        payload,
        getAuthConfig()
      );

      const createdTable =
        response.data.table || response.data;

      if (createdTable?._id) {
        setTables((previous) => [
          createdTable,
          ...previous,
        ]);
      } else {
        await fetchTables();
      }

      setNewTable({
        name: "",
        seats: "",
        location: "Indoor",
      });

      setSuccess("Table added successfully!");

    } catch (err) {
      console.error("Add table error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to add table."
      );
    } finally {
      setSaving(false);
    }
  };

  // Change table status
  const changeStatus = async (id, status) => {
    try {
      setError("");
      setSuccess("");

      await API.patch(
        `/tables/${id}/status`,
        { status },
        getAuthConfig()
      );

      setTables((previous) =>
        previous.map((table) =>
          table._id === id
            ? { ...table, status }
            : table
        )
      );

      setSuccess("Table status updated successfully!");

    } catch (err) {
      console.error("Update status error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update table status."
      );
    }
  };

  // Delete table
  const deleteTable = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this table?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await API.delete(
        `/tables/${id}`,
        getAuthConfig()
      );

      setTables((previous) =>
        previous.filter((table) => table._id !== id)
      );

      setSuccess("Table deleted successfully!");

    } catch (err) {
      console.error("Delete table error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete table."
      );
    }
  };

  // Search and filter
  const filteredTables = tables.filter((table) => {
    const matchesSearch = table.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      table.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="table-management-page">

      {/* Header */}
      <div className="table-management-header">
        <div>
          <h1>Table Management</h1>
          <p>
            Manage restaurant tables and seating arrangements.
          </p>
        </div>

        <div className="table-header-icon">
          <Armchair size={30} />
        </div>
      </div>

      {error && (
        <p className="table-error-message">{error}</p>
      )}

      {success && (
        <p className="table-success-message">{success}</p>
      )}

      {/* Statistics */}
      <div className="table-stats">

        <div className="table-stat-card">
          <Users size={25} />
          <h3>Total Tables</h3>
          <h2>{totalTables}</h2>
        </div>

        <div className="table-stat-card">
          <CheckCircle size={25} />
          <h3>Available</h3>
          <h2>{availableTables}</h2>
        </div>

        <div className="table-stat-card">
          <Clock size={25} />
          <h3>Occupied</h3>
          <h2>{occupiedTables}</h2>
        </div>

        <div className="table-stat-card">
          <Armchair size={25} />
          <h3>Reserved</h3>
          <h2>{reservedTables}</h2>
        </div>

      </div>

      {/* Add Table */}
      <div className="table-management-section">

        <h2>
          <Plus size={21} />
          Add New Table
        </h2>

        <form
          className="table-add-form"
          onSubmit={addTable}
        >

          <input
            type="text"
            name="name"
            placeholder="Table Name (Example: Table 07)"
            value={newTable.name}
            onChange={handleInputChange}
            required
          />

          <input
            type="number"
            name="seats"
            placeholder="Seating Capacity"
            min="1"
            max="50"
            value={newTable.seats}
            onChange={handleInputChange}
            required
          />

          <select
            name="location"
            value={newTable.location}
            onChange={handleInputChange}
          >
            <option value="Indoor">Indoor</option>
            <option value="Outdoor">Outdoor</option>
            <option value="VIP">VIP</option>
          </select>

          <button
            type="submit"
            className="add-table-btn"
            disabled={saving}
          >
            <Plus size={18} />
            {saving ? "Adding..." : "Add Table"}
          </button>

        </form>

      </div>

      {/* Table List */}
      <div className="table-management-section">

        <div className="table-list-header">
          <h2>All Restaurant Tables</h2>

          <div className="table-filters">

            <div className="table-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search table..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >
              <option value="All">All Status</option>
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
              <option value="Reserved">Reserved</option>
            </select>

          </div>
        </div>

        {loading ? (
          <p>Loading restaurant tables...</p>
        ) : (

          <div className="restaurant-tables-grid">

            {filteredTables.length > 0 ? (
              filteredTables.map((table) => (

                <div
                  className="restaurant-table-card"
                  key={table._id}
                >

                  <div className="restaurant-table-top">

                    <div className="restaurant-table-icon">
                      <Armchair size={25} />
                    </div>

                    <button
                      className="delete-table-btn"
                      onClick={() => deleteTable(table._id)}
                      title="Delete Table"
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                  <h3>{table.name}</h3>

                  <div className="restaurant-table-info">

                    <span>
                      <Users size={16} />
                      {table.seats} Seats
                    </span>

                    <span>{table.location}</span>

                  </div>

                  <div className="restaurant-table-status">

                    <span
                      className={`table-status ${table.status?.toLowerCase()}`}
                    >
                      {table.status}
                    </span>

                  </div>

                  <label className="table-status-label">
                    Update Status
                  </label>

                  <select
                    className="table-status-select"
                    value={table.status}
                    onChange={(e) =>
                      changeStatus(
                        table._id,
                        e.target.value
                      )
                    }
                  >
                    <option value="Available">Available</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Reserved">Reserved</option>
                  </select>

                </div>

              ))
            ) : (
              <div className="no-tables-message">
                No tables found.
              </div>
            )}

          </div>

        )}

      </div>

    </div>
  );
}

export default TableManagement;