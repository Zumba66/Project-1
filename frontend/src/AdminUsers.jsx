import React, { useEffect, useState } from "react";
import { FiUsers, FiEdit, FiTrash2, FiPlus } from "react-icons/fi";
import api from "./api";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/api/admin/users");
        setUsers(res.data || []);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message || err.message || "Failed to load users.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/api/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || err.message || "Failed to delete user.",
      );
    }
  };

  const handleUpdate = async (user) => {
    const name = window.prompt("Name:", user.name);
    if (name === null) return;
    const email = window.prompt("Email:", user.email);
    if (email === null) return;
    const contact = window.prompt("Contact:", user.contact || "");
    if (contact === null) return;
    const role = window.prompt("Role (customer/admin):", user.role);
    if (role === null) return;

    try {
      const res = await api.put(`/api/admin/users/${user.id}`, {
        name,
        email,
        contact,
        role,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? res.data.user : u)),
      );
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || err.message || "Failed to update user.",
      );
    }
  };

  return (
    <div className="admin-users">
      {/* MAPAMBO MAPYA YA HEADER YA KISASA */}
      <div
        className="mb-4 p-4 rounded shadow-sm border border-secondary"
        style={{
          background: "rgba(30, 30, 30, 0.75)",
          backdropFilter: "blur(10px)",
          color: "#f8f9fa",
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <div
            className="p-2 rounded-circle d-flex align-items-center justify-content-center"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
          >
            <FiUsers size={28} className="text-info" />
          </div>
          <div>
            <h1 className="h3 mb-0 fw-bold tracking-wide">User Management</h1>
            <p className="mb-0 mt-1 small opacity-75">
              Manage system users and permissions
            </p>
          </div>
        </div>
      </div>

      <div className="admin-card mb-4">
        {/* KITUFE CHA 'ADD USER' KIMEONDOKA HAPA */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5>Users List</h5>
        </div>

        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Created At</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>#{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.contact || "-"}</td>
                  <td>
                    <span
                      className={`badge bg-${
                        user.role === "admin" ? "danger" : "secondary"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td>
                    {user.created_at
                      ? new Date(user.created_at).toLocaleString()
                      : "-"}
                  </td>
                  <td>
                    <span
                      className={`badge bg-${
                        user.status === "active" ? "success" : "secondary"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => handleUpdate(user)}
                    >
                      <FiEdit size={16} />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(user.id)}
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
