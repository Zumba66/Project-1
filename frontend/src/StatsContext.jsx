import React, { createContext, useContext, useState, useCallback } from "react"; // Tumeongeza useCallback hapa
import api from "./api";

const StatsContext = createContext(null);

export const StatsProvider = ({ children }) => {
  const [stats, setStats] = useState({
    totalMaterials: 0,
    myOrders: 0,
    cartItems: 0,
    pendingAmount: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Tumefungia function hii ndani ya useCallback ili isisababishe infinite loop
  const loadCustomerStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get("/api/customer/stats");
      setStats(res.data || {});
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load customer stats.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []); // Mabano matupu yanamaanisha function hii itatengenezwa mara moja tu

  return (
    <StatsContext.Provider
      value={{ stats, loadCustomerStats, isLoading, error }}
    >
      {children}
    </StatsContext.Provider>
  );
};

export const useStats = () => {
  const context = useContext(StatsContext);
  if (!context) {
    throw new Error("useStats must be used within StatsProvider");
  }
  return context;
};
