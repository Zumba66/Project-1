module.exports = function registerAdminRoutes(app, db, authenticationToken) {
  const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ message: "admin access required" });
    }
    next();
  };

  app.get("/api/admin/stats", authenticationToken, adminOnly, (req, res) => {
    const statsQuery = `
      SELECT
        (SELECT COUNT(*) FROM users) AS totalUsers,
        (SELECT COUNT(*) FROM orders) AS totalOrders,
        (SELECT COUNT(*) FROM materials) AS inventoryItems,
        IFNULL((SELECT SUM(total_amount) FROM orders), 0) AS revenue
    `;

    db.query(statsQuery, (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      const row = (results && results[0]) || {
        totalUsers: 0,
        totalOrders: 0,
        inventoryItems: 0,
        revenue: 0,
      };
      res.json({
        totalUsers: row.totalUsers,
        totalOrders: row.totalOrders,
        inventoryItems: row.inventoryItems,
        revenue: parseFloat(row.revenue) || 0,
      });
    });
  });

  app.get("/api/admin/recent-orders", authenticationToken, adminOnly, (req, res) => {
    const recentOrdersQuery = `
      SELECT
        o.id,
        CONCAT('ORD-', LPAD(o.id, 3, '0')) AS orderNumber,
        u.name AS customer,
        o.total_amount AS amount,
        o.status,
        o.created_at AS createdAt
      FROM orders o
      LEFT JOIN users u ON u.id = o.customer_id
      ORDER BY o.created_at DESC
      LIMIT 5
    `;

    db.query(recentOrdersQuery, (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json(results || []);
    });
  });

  app.get("/api/admin/top-materials", authenticationToken, adminOnly, (req, res) => {
    const topMaterialsQuery = `
      SELECT
        m.id,
        m.name,
        m.description,
        m.image_url AS image_url,
        IFNULL(SUM(oi.quantity), 0) AS totalQuantity,
        m.price
      FROM materials m
      LEFT JOIN order_items oi ON oi.material_id = m.id
      GROUP BY m.id, m.name, m.description, m.image_url, m.price
      ORDER BY totalQuantity DESC
      LIMIT 5
    `;

    db.query(topMaterialsQuery, (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json(results || []);
    });
  });

  app.get("/api/admin/users", authenticationToken, adminOnly, (req, res) => {
    const usersQuery = `
      SELECT id, name, email, contact, role, created_at
      FROM users
      ORDER BY id DESC
    `;

    db.query(usersQuery, (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      const users = (results || []).map((user) => ({
        ...user,
        status: "active",
      }));
      res.json(users);
    });
  });

  app.delete("/api/admin/users/:id", authenticationToken, adminOnly, (req, res) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "user id required" });
    if (parseInt(id, 10) === req.user.id) {
      return res.status(400).json({ message: "admin cannot delete own account" });
    }

    db.query("DELETE FROM users WHERE id = ?", [id], (err, result) => {
      if (err) return res.status(500).json({ message: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ message: "user not found" });
      res.json({ message: "user deleted" });
    });
  });

  app.put("/api/admin/users/:id", authenticationToken, adminOnly, (req, res) => {
    const { id } = req.params;
    const { name, email, contact, role } = req.body;
    if (!id) return res.status(400).json({ message: "user id required" });
    if (!name && !email && !contact && !role) {
      return res.status(400).json({ message: "at least one field required for update" });
    }

    const fields = [];
    const values = [];

    if (name) {
      fields.push("name = ?");
      values.push(name);
    }
    if (email) {
      fields.push("email = ?");
      values.push(email);
    }
    if (contact) {
      fields.push("contact = ?");
      values.push(contact);
    }
    if (role) {
      fields.push("role = ?");
      values.push(role);
    }

    values.push(id);
    const updateQuery = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;

    db.query(updateQuery, values, (err, result) => {
      if (err) return res.status(500).json({ message: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ message: "user not found" });

      db.query(
        "SELECT id, name, email, contact, role, created_at FROM users WHERE id = ?",
        [id],
        (selectErr, selectResult) => {
          if (selectErr) return res.status(500).json({ message: selectErr.message });
          if (!selectResult.length) return res.status(404).json({ message: "user not found" });
          res.json({ user: selectResult[0] });
        }
      );
    });
  });
};