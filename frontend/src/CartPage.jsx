import React, { useEffect, useState } from "react";
import CartItem from "./CartItem";
import api from "./api";
import { FiShoppingCart } from "react-icons/fi";
import { useStats } from "./StatsContext.jsx";

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [orderId, setOrderId] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadCart() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/api/cart");
        setCartItems(res.data.items || []);
        setOrderId(res.data.orderId || null);
        setTotalAmount(parseFloat(res.data.totalAmount || 0));
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to load cart");
      } finally {
        setLoading(false);
      }
    }
    loadCart();
  }, []);

  const handleRemove = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const total = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState(null);
  const { loadCustomerStats } = useStats();

  const handlePlaceOrder = async () => {
    setPlaceError(null);
    if (!cartItems.length) return setPlaceError("Cart is empty");
    if (!deliveryLocation) return setPlaceError("Delivery location required");
    setPlacing(true);
    try {
      if (orderId) {
        await api.put(`/api/order/${orderId}`, {
          status: "placed",
          delivery_location: deliveryLocation,
          payment_method: paymentMethod,
        });
      } else {
        await api.post("/api/order", {
          total_amount: total,
          status: "placed",
          delivery_location: deliveryLocation,
          payment_method: paymentMethod,
        });
      }
      await loadCustomerStats();
      const res = await api.get("/api/cart");
      setCartItems(res.data.items || []);
      setOrderId(res.data.orderId || null);
      setTotalAmount(parseFloat(res.data.totalAmount || 0));
      alert("Order placed successfully");
    } catch (err) {
      console.error(err);
      setPlaceError(
        err.response?.data?.message || err.message || "Failed to place order",
      );
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="container py-4">
      <div
        className="p-4 rounded mb-4"
        style={{
          background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
          color: "white",
        }}
      >
        <div className="d-flex align-items-center gap-3 mb-2">
          <FiShoppingCart size={28} />
          <div>
            <h1 className="h3 mb-1">Construction Materials Cart</h1>
            <p className="mb-0 small opacity-75">
              Review the selected materials and quantities before checkout.
            </p>
          </div>
        </div>
      </div>

      <div className="mb-3">
        <h4 className="mb-1">Cart Items</h4>
        {orderId && <p className="text-muted mb-0">Order #{orderId}</p>}
      </div>

      {loading && <div className="alert alert-info">Loading cart...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <>
          <div>
            {cartItems.length ? (
              cartItems.map((item) => (
                <CartItem key={item.id} item={item} onRemove={handleRemove} />
              ))
            ) : (
              <div className="alert alert-secondary">
                Your cart is empty. Add materials from the catalog.
              </div>
            )}
          </div>

          <div className="card p-3 mt-4 bg-light">
            <div className="d-flex justify-content-between align-items-center">
              <strong>Total</strong>
              <span className="fs-5">${total.toFixed(2)}</span>
            </div>
          </div>
          <div className="card p-3 mt-3">
            <h5>Checkout</h5>
            {placeError && (
              <div className="alert alert-danger">{placeError}</div>
            )}
            <div className="mb-2">
              <label className="form-label">Delivery location</label>
              <input
                className="form-control"
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
              />
            </div>
            <div className="mb-2">
              <label className="form-label">Payment method</label>
              <select
                className="form-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="cash">Cash</option>
                <option value="mobile">Mobile Money</option>
                <option value="card">Card</option>
              </select>
            </div>
            <div>
              <button
                className="btn btn-primary"
                disabled={placing}
                onClick={handlePlaceOrder}
              >
                {placing ? "Placing..." : "Place Order"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
