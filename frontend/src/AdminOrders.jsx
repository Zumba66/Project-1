import React, { useEffect, useState } from "react";
import api from "./api";
import { FiList, FiTrash2 } from "react-icons/fi";

export default function AdminOrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // 1. Fetch Orders kutoka Database
  const fetchAllOrders = async () => {
    try {
      const res = await api.get("/api/admin/orders");
      setOrders(res.data);
    } catch (err) {
      setError("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  // 2. Update Status ya Oda
  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await api.patch(`/api/admin/orders/${orderId}/status`, {
        status: newStatus,
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
      );
    } catch (err) {
      alert("Error updating status");
    } finally {
      setUpdatingId(null);
    }
  };

  // 3. Delete Oda kutoka Database
  const handleDelete = async (orderId) => {
    if (!window.confirm("Are you sure you want to delete this?")) return;
    setUpdatingId(orderId);
    try {
      await api.delete(`/api/admin/orders/${orderId}`);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    } catch (err) {
      alert("Error deleting order");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container py-4">
      {/* Header Section */}
      <div
        className="p-4 rounded mb-4"
        style={{
          background: "linear-gradient(135deg, #3a6073, #3a7bd5)",
          color: "white",
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <FiList size={32} />
          <div>
            <h1 className="h3 mb-1">Admin Order Management</h1>
            <p className="mb-0 opacity-75">
              Track, update, or remove client orders.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="alert alert-info">Loading...</div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <div className="card shadow-sm p-3">
          <table className="table table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>#{order.id}</strong>
                  </td>
                  <td>User #{order.customer_id}</td>
                  <td>${parseFloat(order.total_amount).toFixed(2)}</td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="placed">Placed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(order.id)}
                      disabled={updatingId === order.id}
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
