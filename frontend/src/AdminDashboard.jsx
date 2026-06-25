import React, { useState } from "react";
import { Outlet, useNavigate, Link } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import {
  FiLogOut,
  FiMenu,
  FiHome,
  FiUsers,
  FiShoppingCart,
  FiBox,
  FiTool,
  FiBell,
  FiTrash2,
} from "react-icons/fi";

// --- SUB-COMPONENT: ADMIN HOME (Dashboard Overview) ---
const AdminHome = () => {
  const cards = [
    {
      title: "Users",
      count: "12",
      icon: FiUsers,
      path: "/admin/users",
      color: "#3498db",
    },
    {
      title: "Orders",
      count: "45",
      icon: FiShoppingCart,
      path: "/admin/orders",
      color: "#27ae60",
    },
    {
      title: "Inventory",
      count: "120",
      icon: FiBox,
      path: "/admin/inventory",
      color: "#f39c12",
    },
    {
      title: "Recycle Bin",
      count: "5",
      icon: FiTrash2,
      path: "/admin/trash",
      color: "#c0392b",
    },
  ];

  return (
    <div className="container-fluid animate__animated animate__fadeIn">
      <h3 className="mb-4 text-secondary"></h3>
      <div className="row g-4">
        
      </div>
    </div>
  );
};

// --- MAIN ADMIN DASHBOARD ---
export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (user?.role !== "admin")
    return <div className="alert alert-danger text-center">Access Denied</div>;

  const menuItems = [
    { label: "Home", icon: FiHome, path: "/admin" },
    { label: "Users", icon: FiUsers, path: "/admin/users" },
    { label: "Orders", icon: FiShoppingCart, path: "/admin/orders" },
    { label: "Inventory", icon: FiBox, path: "/admin/inventory" },
    { label: "Materials", icon: FiTool, path: "/admin/materials" },
    { label: "Notifications", icon: FiBell, path: "/admin/notifications" },
    
  ];

  return (
    <div className="admin-dashboard d-flex">
      {/* Sidebar */}
      <nav
        className={`admin-sidebar bg-dark text-white p-3 ${sidebarOpen ? "open" : "closed"}`}
      >
        <h4 className="mb-4 text-center">Admin Panel</h4>
        <ul className="nav flex-column gap-2">
          {menuItems.map((item) => (
            <li key={item.path} className="nav-item">
              <Link
                to={item.path}
                className="nav-link text-white d-flex align-items-center gap-2"
              >
                <item.icon size={20} />{" "}
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            </li>
          ))}
        </ul>
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="btn btn-outline-light w-100 mt-5"
        >
          <FiLogOut className="me-2" /> Logout
        </button>
      </nav>

      {/* Main Content */}
      <div className="admin-content flex-grow-1">
        {/* BEAUTIFIED HEADER */}
        <div
          className="admin-topbar p-3 d-flex align-items-center"
          style={{
            background: "linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)",
            color: "white",
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
          }}
        >
          <button
            className="btn btn-link text-white"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <FiMenu size={24} />
          </button>
          <h1
            className="flex-grow-1 text-center m-0"
            style={{
              fontSize: "1.8rem",
              fontWeight: "800",
              letterSpacing: "2px",
              textShadow: "2px 2px 4px rgba(0,0,0,0.3)",
            }}
          >
            CM ORDERING SYSTEM MANAGEMENT
          </h1>
        </div>

        {/* Dynamic Page Content */}
        <div className="admin-page-content p-4">
          <Outlet />
          {window.location.pathname === "/admin" && <AdminHome />}
        </div>
      </div>
    </div>
  );
}
