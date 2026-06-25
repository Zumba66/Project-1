module.exports = function registerCustomerRoutes(app, db, authenticationToken) {
  app.get("/api/customer/stats", authenticationToken, (req, res) => {
    const userId = req.user.id;

    const statsQuery = `
      SELECT
        (SELECT COUNT(*) FROM materials) AS totalMaterials,
        (SELECT COUNT(*) FROM orders WHERE customer_id = ?) AS myOrders,
        IFNULL((
          SELECT SUM(oi.quantity)
          FROM order_items oi
          JOIN orders o ON oi.order_id = o.id
          WHERE o.customer_id = ? AND o.status = 'pending'
        ), 0) AS cartItems,
        IFNULL((
          SELECT o.total_amount
          FROM orders o
          WHERE o.customer_id = ? AND o.status = 'pending'
          LIMIT 1
        ), 0) AS pendingAmount
    `;

    db.query(statsQuery, [userId, userId, userId], (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      const stats = (results && results[0]) || {
        totalMaterials: 0,
        myOrders: 0,
        cartItems: 0,
        pendingAmount: 0,
      };
      res.json({
        totalMaterials: Number(stats.totalMaterials || 0),
        myOrders: Number(stats.myOrders || 0),
        cartItems: Number(stats.cartItems || 0),
        pendingAmount: parseFloat(stats.pendingAmount || 0),
      });
    });
  });
};