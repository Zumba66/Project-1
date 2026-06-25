import React from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import{CartProvider} from './CartContext.jsx'
import Login from "./Login.jsx";
import Register from "./Register.jsx";
import Dashboard from "./Dashboard.jsx";
import Create from "./Create.jsx";
import Edit from "./Edit.jsx";
import AdminDashboard from "./AdminDashboard.jsx";
import AdminHome from "./AdminHome.jsx";
import AdminUsers from "./AdminUsers.jsx";
import AdminOrders from "./AdminOrders.jsx";
import AdminInventory from "./AdminInventory.jsx";
import AdminMaterials from "./AdminMaterials.jsx";
import AdminNotifications from "./AdminNotifications.jsx";
import CartPage from "./CartPage.jsx";
import CustomerComments from "./CustomerComments.jsx";
import CustomerHome from "./CustomerHome.jsx";
import CustomerMaterials from "./CustomerMaterials.jsx";
import CustomerNotifications from "./CustomerNotifications.jsx";
import CustomerOrders from "./CustomerOrders.jsx";
import RequireAuth from "./RequireAuth.jsx";
import AdminActivityLogs from "./AdminActivityLogs.jsx";



export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <div className="app-container">
          <Routes>
            <Route path="/" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/materials" element={<CustomerMaterials />} />
            <Route path="/cart" element={<CartPage/>} />
            <Route path="/AdminActivityLogs" element={<AdminActivityLogs/>}/>
            
          

            {/* protected dashboard routes */}
            <Route
              path="/dashboard/*"
              element={
                <RequireAuth allowedRoles={["customer", "admin"]}>
                  <Dashboard />
                </RequireAuth>
              }
            >
              <Route index element={<CustomerHome />} />
              <Route path="orders" element={<CartPage />} />
              <Route path="my-orders" element={<CustomerOrders />} />
              <Route path="comments" element={<CustomerComments />} />
              <Route path="notifications" element={<CustomerNotifications />} />
              <Route path="materials" element={<CustomerMaterials />} />
              <Route path="create" element={<Create />} />
              <Route path="edit/:id" element={<Edit />} />
            </Route>

            {/* admin routes */}
            <Route
              path="/admin/*"
              element={
                <RequireAuth allowedRoles={["admin"]}>
                  <AdminDashboard />
                </RequireAuth>
              }
            >
              <Route index element={<AdminHome />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="inventory" element={<AdminInventory />} />
              <Route path="materials" element={<AdminMaterials />} />
              <Route path="notifications" element={<AdminNotifications />} />
            </Route>

            {/* legacy or catch-all redirects */}
            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}
