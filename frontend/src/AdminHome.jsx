import React, { useEffect, useState } from "react";
import api from "./api";
import {
  FiShield,
  FiActivity,
  FiUser,
  FiGlobe,
  FiClock,
  FiMail,
} from "react-icons/fi";

export default function AdminUserLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUserLogs() {
      try {
        const res = await api.get("/api/admin/user-logs");
        setLogs(res.data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to load user logs");
      } finally {
        setLoading(false);
      }
    }
    fetchUserLogs();
  }, []);

  const getActionBadgeClass = (action) => {
    const act = action.toUpperCase();
    if (act.includes("ORDER") || act.includes("PLACE"))
      return "bg-primary text-white";
    if (act.includes("DELETE") || act.includes("REMOVE"))
      return "bg-danger text-white";
    if (act.includes("UPDATE") || act.includes("LOGIN"))
      return "bg-warning text-dark";
    if (act.includes("ADD") || act.includes("INSERT"))
      return "bg-success text-white";
    return "bg-secondary text-white";
  };

  return (
    <div className="container py-4">
      <div
        className="p-4 rounded mb-4"
        style={{
          background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
          color: "white",
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <FiShield size={32} />
          <div>
            <h1 className="h3 mb-1">User Activity Audit Logs</h1>
            <p className="mb-0 small opacity-75">
              Monitor real-time user functions, orders, and system interactions
              across the platform.
            </p>
          </div>
        </div>
      </div>

      {loading && <div className="alert alert-info">Fetching user logs...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <div className="card shadow-sm p-3">
          {logs.length ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>Log ID</th>
                    <th>User Details</th>
                    <th>Function / Action</th>
                    <th>Execution Details</th>
                    <th>Network (IP)</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <span className="text-muted">#{log.id}</span>
                      </td>
                      <td>
                        <div className="fw-bold text-dark">
                          <FiUser className="me-1 text-secondary" />{" "}
                          {log.user_name}
                        </div>
                        <small className="text-muted d-block">
                          <FiMail className="me-1" /> {log.user_email}
                        </small>
                      </td>
                      <td>
                        <span
                          className={`badge px-2.5 py-1.5 fw-bold ${getActionBadgeClass(log.action)}`}
                        >
                          <FiActivity className="me-1" />
                          {log.action.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="text-wrap" style={{ maxWidth: "320px" }}>
                        <span className="text-secondary small">
                          {log.details}
                        </span>
                      </td>
                      <td>
                        <small className="text-muted">
                          <FiGlobe className="me-1" /> {log.ip_address}
                        </small>
                      </td>
                      <td>
                        <small className="text-muted text-nowrap">
                          <FiClock className="me-1" />{" "}
                          {new Date(log.created_at).toLocaleString()}
                        </small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-4 text-muted">
              <h5>No user activities recorded yet.</h5>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
