import { useState, useEffect, useCallback } from "react";

import {
  Users,
  UserPlus,
  Search,
  Trash2,
  ShieldCheck,
  Mail,
  Phone,
  RefreshCw,
  Edit,
  X,
} from "lucide-react";

import API from "../services/api";

import "../styles/StaffManagement.css";

function StaffManagement() {
  const [staff, setStaff] = useState([]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "waiter",
  };

  const [newStaff, setNewStaff] = useState(initialForm);

  // Role Names
  const roleNames = {
    waiter: "Waiter",
    kitchen: "Kitchen Staff",
    manager: "Manager",
    cashier: "Cashier",
  };

  // Authentication
  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in as Admin.");
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Fetch Staff
  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/staff",
        getAuthConfig()
      );

      setStaff(response.data.staff || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to fetch staff members."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Loading
  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  // Input Changes
  const handleInputChange = (e) => {
    setNewStaff({
      ...newStaff,
      [e.target.name]: e.target.value,
    });
  };

  // Add or Update Staff
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!/^[0-9]{10}$/.test(newStaff.phone)) {
        throw new Error("Enter a valid 10-digit phone number.");
      }

      let response;

      if (editingId) {
        // Update Existing Staff
        const payload = {
          name: newStaff.name.trim(),
          email: newStaff.email.trim(),
          phone: newStaff.phone,
          role: newStaff.role,
        };

        response = await API.put(
          `/staff/${editingId}`,
          payload,
          getAuthConfig()
        );

        setSuccess("Staff member updated successfully!");

      } else {
        // Create New Staff
        if (newStaff.password.length < 8) {
          throw new Error(
            "Password must contain at least 8 characters."
          );
        }

        response = await API.post(
          "/staff",
          {
            name: newStaff.name.trim(),
            email: newStaff.email.trim(),
            phone: newStaff.phone,
            password: newStaff.password,
            role: newStaff.role,
          },
          getAuthConfig()
        );

        setSuccess("Staff member added successfully!");
      }

      setNewStaff(initialForm);
      setEditingId(null);

      await fetchStaff();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to save staff member."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit Staff
  const editStaff = (person) => {
    setEditingId(person._id);

    setNewStaff({
      name: person.name,
      email: person.email,
      phone: person.phone,
      password: "",
      role: person.role,
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel Editing
  const cancelEdit = () => {
    setEditingId(null);
    setNewStaff(initialForm);
    setError("");
    setSuccess("");
  };

  // Activate / Deactivate Staff
  const toggleStatus = async (person) => {
    try {
      setError("");
      setSuccess("");

      const newStatus = !person.isActive;

      const response = await API.patch(
        `/staff/${person._id}/status`,
        {
          isActive: newStatus,
        },
        getAuthConfig()
      );

      setStaff((previous) =>
        previous.map((item) =>
          item._id === person._id
            ? response.data.staff
            : item
        )
      );

      setSuccess(
        newStatus
          ? "Staff account activated successfully!"
          : "Staff account deactivated successfully!"
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to update staff status."
      );
    }
  };

  // Delete Staff
  const deleteStaff = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this staff member?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      await API.delete(
        `/staff/${id}`,
        getAuthConfig()
      );

      setStaff((previous) =>
        previous.filter((person) => person._id !== id)
      );

      setSuccess("Staff member deleted successfully!");

      if (editingId === id) {
        cancelEdit();
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to delete staff member."
      );
    }
  };

  // Statistics
  const totalStaff = staff.length;

  const activeStaff = staff.filter(
    (person) => person.isActive
  ).length;

  const inactiveStaff = totalStaff - activeStaff;

  // Search and Role Filter
  const filteredStaff = staff.filter((person) => {
    const matchesSearch =
      person.name.toLowerCase().includes(search.toLowerCase()) ||
      person.email.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "All" || person.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="staff-page">

      {/* Header */}
      <div className="staff-header">

        <div>
          <h1>Staff Management</h1>
          <p>Manage your restaurant team members.</p>
        </div>

        <div className="staff-header-icon">
          <Users size={30} />
        </div>

      </div>

      {/* Messages */}
      {error && (
        <div className="staff-error">
          {error}
        </div>
      )}

      {success && (
        <div className="staff-success">
          {success}
        </div>
      )}

      {/* Refresh */}
      <button
        className="staff-refresh"
        onClick={fetchStaff}
        disabled={loading}
      >
        <RefreshCw size={17} />
        Refresh Staff
      </button>

      {/* Statistics */}
      <div className="staff-stats">

        <div className="staff-stat-card">
          <Users size={25} />
          <h3>Total Staff</h3>
          <h2>{totalStaff}</h2>
        </div>

        <div className="staff-stat-card">
          <ShieldCheck size={25} />
          <h3>Active Staff</h3>
          <h2>{activeStaff}</h2>
        </div>

        <div className="staff-stat-card">
          <Users size={25} />
          <h3>Inactive Staff</h3>
          <h2>{inactiveStaff}</h2>
        </div>

      </div>

      {/* Add / Edit Staff Form */}
      <div className="staff-section">

        <h2>
          {editingId ? (
            <>
              <Edit size={21} />
              Edit Staff Member
            </>
          ) : (
            <>
              <UserPlus size={21} />
              Add New Staff Member
            </>
          )}
        </h2>

        <form
          className="staff-form"
          onSubmit={handleSubmit}
        >

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={newStaff.name}
            onChange={handleInputChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={newStaff.email}
            onChange={handleInputChange}
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="10-digit Phone Number"
            value={newStaff.phone}
            onChange={handleInputChange}
            pattern="[0-9]{10}"
            required
          />

          {!editingId && (
            <input
              type="password"
              name="password"
              placeholder="Temporary Password (8+ characters)"
              value={newStaff.password}
              onChange={handleInputChange}
              minLength="8"
              required
            />
          )}

          <select
            name="role"
            value={newStaff.role}
            onChange={handleInputChange}
            required
          >
            <option value="waiter">Waiter</option>
            <option value="kitchen">Kitchen Staff</option>
            <option value="manager">Manager</option>
            <option value="cashier">Cashier</option>
          </select>

          <button
            type="submit"
            className="staff-add-btn"
            disabled={saving}
          >
            <UserPlus size={18} />

            {saving
              ? "Saving..."
              : editingId
              ? "Update Staff"
              : "Add Staff"}
          </button>

          {editingId && (
            <button
              type="button"
              className="staff-cancel-btn"
              onClick={cancelEdit}
            >
              <X size={18} />
              Cancel
            </button>
          )}

        </form>

      </div>

      {/* Staff List */}
      <div className="staff-section">

        <div className="staff-list-header">

          <h2>All Staff Members</h2>

          <div className="staff-filters">

            <div className="staff-search">

              <Search size={18} />

              <input
                type="text"
                placeholder="Search staff..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="All">All Roles</option>
              <option value="waiter">Waiter</option>
              <option value="kitchen">Kitchen Staff</option>
              <option value="manager">Manager</option>
              <option value="cashier">Cashier</option>
            </select>

          </div>

        </div>

        {/* Staff Table */}
        <div className="staff-table-wrapper">

          {loading ? (

            <p>Loading staff members...</p>

          ) : (

            <table className="staff-table">

              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Contact</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredStaff.length > 0 ? (

                  filteredStaff.map((person) => (

                    <tr key={person._id}>

                      <td>
                        <div className="staff-name">

                          <div className="staff-avatar">
                            {person.name.charAt(0).toUpperCase()}
                          </div>

                          <span>{person.name}</span>

                        </div>
                      </td>

                      <td>
                        <div className="staff-contact">

                          <span>
                            <Mail size={14} />
                            {person.email}
                          </span>

                          <span>
                            <Phone size={14} />
                            {person.phone}
                          </span>

                        </div>
                      </td>

                      <td>
                        {roleNames[person.role] || person.role}
                      </td>

                      <td>

                        <span
                          className={`staff-status ${
                            person.isActive ? "active" : "inactive"
                          }`}
                        >
                          {person.isActive ? "Active" : "Inactive"}
                        </span>

                      </td>

                      <td>

                        <div className="staff-actions">

                          <button
                            type="button"
                            className="staff-toggle-btn"
                            onClick={() => toggleStatus(person)}
                          >
                            {person.isActive
                              ? "Deactivate"
                              : "Activate"}
                          </button>

                          <button
                            type="button"
                            className="staff-edit-btn"
                            onClick={() => editStaff(person)}
                            title="Edit Staff"
                          >
                            <Edit size={17} />
                          </button>

                          <button
                            type="button"
                            className="staff-delete-btn"
                            onClick={() => deleteStaff(person._id)}
                            title="Delete Staff"
                          >
                            <Trash2 size={18} />
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td colSpan="5" className="staff-empty">
                      No staff members found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          )}

        </div>

      </div>

    </div>
  );
}

export default StaffManagement;