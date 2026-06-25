import React, { useEffect, useState } from "react";
import {
  FiTrendingUp,
  FiTrendingDown,
  FiBarChart2,
  FiCalendar,
} from "react-icons/fi";
import api from "./api";

export default function InventoryStatistics() {
  const [stats, setStats] = useState({
    dailyTrend: [],
    topMaterials: [],
    lessMaterials: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchStatistics() {
      try {
        setLoading(true);
        const res = await api.get("/api/inventory-statistics");
        setStats(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch inventory statistics.");
      } finally {
        setLoading(false);
      }
    }
    fetchStatistics();
  }, []);

  if (loading)
    return (
      <div className="p-4 text-center text-muted fw-semibold">
        <div
          className="spinner-border spinner-border-sm me-2 text-primary"
          role="status"
        ></div>
        Loading statistics...
      </div>
    );
  if (error)
    return (
      <div className="alert alert-danger m-4 border-0 shadow-sm">{error}</div>
    );

  return (
    <div className="inventory-statistics p-4">
      {/* Decorative Main Header */}
      <div
        className="mb-4 p-4 rounded-4 shadow-sm text-white position-relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
          borderLeft: "5px solid #38ef7d",
        }}
      >
        <div className="d-flex align-items-center gap-3 position-relative z-1">
          <div
            className="p-3 bg-white bg-opacity-10 rounded-3 d-flex align-items-center justify-content-center shadow-sm"
            style={{ backdropFilter: "blur(5px)" }}
          >
            <FiBarChart2 size={32} style={{ color: "#38ef7d" }} />
          </div>
          <div>
            <h1
              className="h3 mb-1 fw-bold tracking-tight text-uppercase"
              style={{ letterSpacing: "1px" }}
            >
              Inventory Statistics & Trends
            </h1>
            <p className="mb-0 small text-white-50">
              Real-time daily performance metrics and material velocity analysis
            </p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Fast Moving Materials Component */}
        <div className="col-md-6">
          <div className="card shadow-sm border-0 h-100 rounded-3 overflow-hidden">
            <div
              className="card-header text-white d-flex align-items-center gap-2 border-0 py-3"
              style={{
                background:
                  "linear-gradient(90deg, rgba(25, 135, 84, 0.85), rgba(0, 0, 0, 0.25))",
                backdropFilter: "blur(5px)",
              }}
            >
              <FiTrendingUp size={18} />
              <h5 className="mb-0 fw-bold text-white">Fast Moving Materials</h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-hover align-middle m-0">
                  <thead>
                    <tr className="table-light">
                      <th>Material Name</th>
                      <th className="text-end">Total Sold</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topMaterials.length > 0 ? (
                      stats.topMaterials.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <span className="badge bg-light text-dark border p-2 font-monospace">
                              {item.material_id}
                            </span>
                          </td>
                          <td className="text-end text-success fw-bold">
                            {item.total_quantity} pcs
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" className="text-center text-muted py-3">
                          No data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Slow Moving Materials Component */}
        <div className="col-md-6">
          <div className="card shadow-sm border-0 h-100 rounded-3 overflow-hidden">
            <div
              className="card-header text-white d-flex align-items-center gap-2 border-0 py-3"
              style={{
                background:
                  "linear-gradient(90deg, rgba(220, 53, 69, 0.85), rgba(0, 0, 0, 0.25))",
                backdropFilter: "blur(5px)",
              }}
            >
              <FiTrendingDown size={18} />
              <h5 className="mb-0 fw-bold text-white">Slow Moving Materials</h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-hover align-middle m-0">
                  <thead>
                    <tr className="table-light">
                      <th>Material Name</th>
                      <th className="text-end">Total Sold</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.lessMaterials.length > 0 ? (
                      stats.lessMaterials.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <span className="badge bg-light text-dark border p-2 font-monospace">
                              {item.material_id}
                            </span>
                          </td>
                          <td className="text-end text-muted fw-semibold">
                            {item.total_quantity} pcs
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" className="text-center text-muted py-3">
                          No data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Sales Trend Component */}
        <div className="col-12">
          <div className="card shadow-sm border-0 rounded-3 overflow-hidden">
            <div
              className="card-header text-white d-flex align-items-center gap-2 border-0 py-3"
              style={{
                background:
                  "linear-gradient(90deg, rgba(33, 37, 41, 0.85), rgba(0, 0, 0, 0.3))",
                backdropFilter: "blur(5px)",
              }}
            >
              <FiCalendar size={18} />
              <h5 className="mb-0 fw-bold text-white">
                Daily Trend: Monthly Sales Performance
              </h5>
            </div>
            <div className="card-body">
              <div
                className="table-responsive"
                style={{ maxHeight: "350px", overflowY: "auto" }}
              >
                <table className="table table-striped table-hover align-middle m-0">
                  <thead className="table-light sticky-top">
                    <tr>
                      <th>Date</th>
                      <th className="text-end">Total Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.dailyTrend.length > 0 ? (
                      stats.dailyTrend.map((trend, idx) => (
                        <tr key={idx}>
                          <td className="text-secondary fw-semibold">
                            {new Date(trend.date).toLocaleDateString("en-GB")}
                          </td>
                          <td className="text-end fw-bold text-primary">
                            {Number(trend.total_sold).toLocaleString()} TZS
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" className="text-center text-muted py-4">
                          No sales recorded for the current month.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
