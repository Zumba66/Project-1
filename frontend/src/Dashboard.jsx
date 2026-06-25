import React, { useState, useEffect } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import {
  FiLogOut,
  FiMenu,
  FiX,
  FiBell,
  FiPackage,
  FiMessageSquare,
  FiBox,
  FiShoppingCart,
  FiUser,
  FiUsers,
  FiHome,
} from "react-icons/fi";
import "./Dashboard.css";

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : null;

  const role = (user?.role || "customer").toLowerCase();

  // build sidebar menu depending on role
  const menuItems = React.useMemo(() => {
    if (role === "admin") {
      return [
        { label: "Admin Home", path: "/admin", icon: FiHome },
        { label: "Users", path: "/admin/users", icon: FiUsers },
        { label: "Orders", path: "/admin/orders", icon: FiShoppingCart },
        { label: "Inventory", path: "/admin/inventory", icon: FiPackage },
        { label: "Materials", path: "/admin/materials", icon: FiBox },
        { label: "Notifications", path: "/admin/notifications", icon: FiBell },
      ];
    }

    if (role === "supplier" || role === "suplayer") {
      // supplier menu (fallback for misspelling 'suplayer')
      return [
        { label: "Supplier Home", path: "/supplier", icon: FiHome },
        { label: "Supply Orders", path: "/supplier/orders", icon: FiShoppingCart },
        { label: "Materials", path: "/supplier/materials", icon: FiBox },
        { label: "Inventory", path: "/supplier/inventory", icon: FiPackage },
        { label: "Messages", path: "/supplier/messages", icon: FiMessageSquare },
      ];
    }

    // default: customer
    return [
      { label: "Home", path: "/dashboard", icon: FiHome },
      { label: "Orders", path: "/dashboard/orders", icon: FiShoppingCart },
      { label: "Materials", path: "/dashboard/materials", icon: FiBox },
      
      { label: "Notifications", path: "/dashboard/notifications", icon: FiBell },
      { label: "Comments", path: "/dashboard/comments", icon: FiMessageSquare },
    ];
  }, [role]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="customer-dashboard">
      {/* Sidebar Navigation */}
      <aside className={`customer-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <h3 className="sidebar-title">
            <FiHome style={{ marginRight: "8px" }} />
            Dashboard
          </h3>
          <small className="sidebar-role">{role.toUpperCase()}</small>
          <button
            className="close-btn d-md-none"
            onClick={() => setSidebarOpen(false)}
          >
            <FiX size={24} />
          </button>
        </div>

        <nav className="customer-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className="nav-link"
                onClick={() => setSidebarOpen(false)}
              >
                <Icon /> {item.label}
              </Link>
            );
          })}
          {role === "admin" && (
            <Link to="/admin" className="nav-link" onClick={() => setSidebarOpen(false)}>
              <FiUsers /> Admin Panel
            </Link>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <p className="user-name">{user?.name || user?.email}</p>
            <p className="user-email">{user?.email}</p>
          </div>
          <button className="btn btn-logout w-100" onClick={handleLogout}>
            <FiLogOut /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="customer-main">
        {/* Header */}
        <header className="customer-header">
          <button
            className="toggle-btn d-md-none"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <FiMenu size={24} />
          </button>
          <h1>CM ORDERING SYSTEM MANAGMENT </h1>
          <div className="header-info">
           

            {user && (
              <div className="header-user">
                <div
                  className="avatar"
                  onClick={() => setUserMenuOpen((s) => !s)}
                  title={user?.name || user?.email}
                >
                  {initials || <FiUser />}
                </div>
               

                {userMenuOpen && (
                  <div className="user-menu">
                    <button
                      className="btn btn-sm btn-light"
                      onClick={() => {
                        setUserMenuOpen(false);
                        handleLogout();
                      }}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Content Area */}
        <main className="customer-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
