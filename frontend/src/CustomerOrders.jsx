import React, { useEffect, useState } from "react";
import api from "./api";

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/api/orders/details");
        setOrders(res.data || []);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to load your orders.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const toggleOrderDetails = (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
    } else {
      setExpandedOrderId(orderId);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return "bg-warning text-dark";
      case "confirmed":
        return "bg-info text-white";
      case "processing":
        return "bg-primary";
      case "shipped":
        return "bg-purple text-white";
      case "delivered":
        return "bg-success";
      case "cancelled":
        return "bg-danger";
      default:
        return "bg-secondary";
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0 text-gray-800">My Order History</h1>
        <span className="badge bg-secondary fs-6">{orders.length} Orders</span>
      </div>

      {loading && (
        <div className="d-flex justify-content-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {error && <div className="alert alert-danger shadow-sm">{error}</div>}

      {!loading && !orders.length && !error && (
        <div className="text-center py-5 shadow-sm bg-light rounded">
          <p className="text-muted mb-0">You have not placed any orders yet.</p>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="card shadow-sm border-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col" style={{ width: "50px" }}></th>
                  <th scope="col">Order ID</th>
                  <th scope="col">Date Placed</th>
                  <th scope="col">Delivery Location</th>
                  <th scope="col">Payment Method</th>
                  <th scope="col">Total Amount (TSH)</th>
                  <th scope="col" className="pe-4">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <React.Fragment key={o.id}>
                    <tr
                      onClick={() => toggleOrderDetails(o.id)}
                      style={{ cursor: "pointer" }}
                      className={expandedOrderId === o.id ? "table-active" : ""}
                    >
                      <td className="text-center">
                        <button className="btn btn-sm btn-light p-1 row-toggle-btn">
                          {expandedOrderId === o.id ? "▼" : "▶"}
                        </button>
                      </td>
                      <td className="fw-bold">#{o.id}</td>
                      <td>
                        {o.created_at
                          ? new Date(o.created_at).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </td>
                      <td>{o.delivery_location || "—"}</td>
                      <td className="text-capitalize">
                        {o.payment_method || "—"}
                      </td>
                      <td className="fw-bold">
                        {parseFloat(o.total_amount || 0).toLocaleString(
                          "en-US",
                          { minimumFractionDigits: 2 },
                        )}
                      </td>
                      <td className="pe-4">
                        <span
                          className={`badge rounded-pill ${getStatusBadge(o.status)} text-capitalize`}
                        >
                          {o.status}
                        </span>
                      </td>
                    </tr>

                    {expandedOrderId === o.id && (
                      <tr>
                        <td colSpan="7" className="bg-light p-4">
                          <div className="card border-0 shadow-sm rounded-3 p-3 mx-3">
                            <h6 className="fw-bold text-secondary mb-3">
                              Items Included in this Order
                            </h6>
                            <div className="table-responsive">
                              <table className="table table-sm table-bordered align-middle mb-0">
                                <thead className="table-dark">
                                  <tr>
                                    <th>Material / Item Name</th>
                                    <th className="text-center">Quantity</th>
                                    <th className="text-end">Unit Price</th>
                                    <th className="text-end">Subtotal</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {o.items && o.items.length > 0 ? (
                                    o.items.map((item) => (
                                      <tr key={item.id}>
                                        <td className="fw-semibold">
                                          {item.material_name}
                                        </td>
                                        <td className="text-center">
                                          {item.quantity}
                                        </td>
                                        <td className="text-end">
                                          {parseFloat(
                                            item.unit_price,
                                          ).toLocaleString("en-US", {
                                            minimumFractionDigits: 2,
                                          })}
                                        </td>
                                        <td className="text-end fw-bold">
                                          {parseFloat(
                                            item.subtotal,
                                          ).toLocaleString("en-US", {
                                            minimumFractionDigits: 2,
                                          })}
                                        </td>
                                      </tr>
                                    ))
                                  ) : (
                                    <tr>
                                      <td
                                        colSpan="4"
                                        className="text-center text-muted"
                                      >
                                        No items found for this order.
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
