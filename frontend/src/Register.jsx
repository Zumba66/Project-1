import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "./api";
import { useAuth } from "./AuthContext.jsx";
import { toast } from "react-toastify";
import { FiUserPlus, FiLayers } from "react-icons/fi";
import "./AuthPages.css";

export default function Register() {
  const [values, setValues] = useState({ name: "", email: "",contact:"", password: "" });
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { user, login } = useAuth();

  React.useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/api/register", values);
      const data = res.data || {};
      const userPayload = data.user || data;
      const token = data.token || userPayload?.token;
      login({ ...userPayload, token });
      toast.success("Registration successful");
      navigate("/dashboard");
    } catch (err) {
      console.error(err)
      const message =
        err.response?.data?.message ||"Registration failed";
      setError(message);
      toast.error(message);
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <div className="auth-brand">
          <FiLayers size={24} />
          <span>CM ORDERING SYSTEM MANAGEMENT</span>
        </div>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-description">
          Join CM Ordering System Management to manage materials, orders, and customers with a beautiful admin dashboard.
        </p>
      </header>

      <section className="auth-card-wrap">
        <div className="auth-card">
          <div className="auth-card-body">
            <div className="mb-4 text-center">
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle" style={{ width: 72, height: 72, background: "rgba(255,255,255,0.08)" }}>
                <FiUserPlus size={34} />
              </div>
              <h2 className="mt-3">Register</h2>
              <p className="text-muted">Create a new account for your construction management system.</p>
            </div>
            {error && <div className="alert alert-danger auth-alert">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={values.name}
                  onChange={(e) => setValues({ ...values, [e.target.name]: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={values.email}
                  onChange={(e) => setValues({ ...values, [e.target.name]: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Contact</label>
                <input
                  type="text"
                  name="contact"
                  className="form-control"
                  value={values.contact}
                  onChange={(e) => setValues({ ...values, [e.target.name]: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  name="password"
                  className="form-control"
                  value={values.password}
                  onChange={(e) => setValues({ ...values, [e.target.name]: e.target.value })}
                  required
                />
              </div>
              <button className="btn btn-success w-100" type="submit">
                Register
              </button>
            </form>
            <p className="mt-3 text-center text-white-50">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </section>

      <footer className="auth-footer">
        <p>CM ORDERING SYSTEM MANAGEMENT © {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
