import { createRoot } from "react-dom/client";
import { AuthProvider } from "./AuthContext.jsx";
import { StatsProvider } from "./StatsContext.jsx";
import { ToastContainer } from "react-toastify";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "react-toastify/dist/ReactToastify.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <StatsProvider>
      <App />
      <ToastContainer position="top-center" />
    </StatsProvider>
  </AuthProvider>,
);
