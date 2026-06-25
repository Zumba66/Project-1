import React, { useEffect, useState } from "react";
import api from "./api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { FiShield, FiActivity, FiUser, FiGlobe, FiClock } from "react-icons/fi";

export default function AdminActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [logsRes, chartRes] = await Promise.all([
          api.get("/api/admin/logs"),
          api.get("/api/admin/logs/chart-data")
        ]);
        setLogs(logsRes.data);
        setChartData(chartRes.data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to load system logs");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const getActionColor = (action) => {
    const act = action.toUpperCase();
    if (act.includes("ORDER")) return "text-primary";
    if (act.includes("DELETE") || act.includes("REMOVE")) return "text-danger";
    if (act.includes("UPDATE") || act.includes("EDIT")) return "text-warning text-dark";
    if (act.includes("ADD") || act.includes("INSERT")) return "text-success";
    return "text-secondary";
  };

  return (
    <div className="container py-4">
      <div className="p-4 rounded mb-4" style={{ background: "linear-gradient(135deg, #141e30 0%, #243b55 100%)", color: "white" }}>
        <div className="d-flex align-items-center gap-3">
          <FiShield size={32} />
          <div>
            <h1 className="h3 mb-1">System Audit Trails & Trends</h1>
            <p className="mb-0 small opacity-75">Admin live overview of all user operations, modifications, and system events.</p>
          </div>
        </div>
      </div>

      {loading && <div className="alert alert-info">Loading system logs and trends...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <>
          <div className="card shadow-sm p-4 mb-4">
            <h5 className="card-title mb-3 fw-bold text-secondary">
              <FiActivity className="me-2 text-primary" /> Real-Time System Activity Trends (Last 7 Days)
            </h5>
            <div style={{ width: "100%", height: 250 }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(tick) => new Date(tick).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} />
                  <YAxis allowDecimals={false} />
                  <Tooltip labelFormatter={(label) => new Date(label).toLocaleDateString()} />
                  <Bar dataKey="count" fill="#3498db" radius={[4, 4, 0, 0]} name="Total Actions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card shadow-sm p-3">
            <h5 className="card-title mb-3 fw-bold text-secondary px-2">Live User Function Logs</h5>
            {logs.length ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Log ID</th>
                      <th>User / Performer</th>
                      <th>Function / Action</th>
                      <th>Execution Details</th>
                      <th>Network (IP)</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td><span className="text-muted">#{log.id}</span></td>
                        <td>
                          <span className="fw-semibold">
                            <FiUser className="me-1 text-muted" /> User #{log.user_id}
                          </span>
                        </td>
                        <td>
                          <span className={`fw-bold ${getActionColor(log.action)}`}>
                            <FiActivity className="me-1" />
                            {log.action.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="text-wrap" style={{ maxWidth: "300px" }}>
                          <small className="text-dark">{log.details}</small>
                        </td>
                        <td>
                          <small className="text-muted">
                            <FiGlobe className="me-1" /> {log.ip_address}
                          </small>
                        </td>
                        <td>
                          <small className="text-muted text-nowrap">
                            <FiClock className="me-1" /> {new Date(log.created_at).toLocaleString()}
                          </small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-muted">
                <h5>No system activity logged yet.</h5>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}