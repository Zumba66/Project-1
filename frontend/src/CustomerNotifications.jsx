import React, { useEffect, useState } from "react";
import api from "./api";
import { FiPackage, FiClock, FiCheckCircle, FiTruck } from "react-icons/fi";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await api.get("/api/customer/orders");
        setOrders(res.data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return (
          <span className="badge bg-warning text-dark">
            <FiClock /> Pending
          </span>
        );
      case "placed":
        return (
          <span className="badge bg-primary">
            <FiPackage /> Placed
          </span>
        );
      case "shipped":
        return (
          <span className="badge bg-info">
            <FiTruck /> Shipped
          </span>
        );
      case "delivered":
        return (
          <span className="badge bg-success">
            <FiCheckCircle /> Delivered
          </span>
        );
      default:
        return <span className="badge bg-secondary">{status}</span>;
    }
  };

  return (
    <div className="container py-4">
      <div
        className="p-4 rounded mb-4"
        style={{
          background: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
          color: "white",
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <FiPackage size={28} />
          <div>
            <h1 className="h3 mb-1">My Orders</h1>
            <p className="mb-0 small opacity-75">
              Track the status of your construction material orders.
            </p>
          </div>
        </div>
      </div>

      {loading && <div className="alert alert-info">Loading orders...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <div className="table-responsive">
          {orders.length ? (
            <table className="table table-bordered table-striped align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Delivery Location</th>
                  <th>Payment</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>#{order.id}</strong>
                    </td>
                    <td>{new Date(order.order_date).toLocaleDateString()}</td>
                    <td>{order.delivery_location}</td>
                    <td className="text-capitalize">{order.payment_method}</td>
                    <td>${parseFloat(order.total_amount).toFixed(2)}</td>
                    <td>{getStatusBadge(order.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="alert alert-secondary">
              You haven't placed any orders yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
