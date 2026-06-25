const express = require("express");
const cors = require("cors");
const mysql = require("mysql");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userSchema = require("./validators/userValidator");
const registerAdminRoutes = require("./adminRoutes");
const registerCustomerRoutes = require("./customerRoutes");
const port = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";
const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  pass: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "project",
});

// logs audit
const logActivity = (userId, action, details, req) => {
  const ipAddress = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  const sql =
    "INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)";

  db.query(sql, [userId, action, details, ipAddress], (err) => {
    if (err) console.error("Activity Log Error: " + err.message);
  });
};
// statarp of server
db.query("SELECT 1", (err) => {
  if (err) {
    console.error('data base not connected (',
      process.env.DB_HOST||'localhost',
      ').ensure that',
      process.env.DB_NAME||'project',
      'database is connected'
    );
  } else {
    console.log("data base connected");
  }
});
//generateJWT of user
function generateToken(user) {
  const payload = { id: user.id, email: user.email, role: user.role };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "16h" });
}
// authentication of midddlewares
function authenticationToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(401).json({ message: err.message });
    req.user = user;
    next();
  });
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "admin access required" });
  }
  next();
}

// register user normaly
app.post("/api/register", async (req, res) => {
  const{error}=userSchema.validate(req.body);{
    if(error){
      return res.status(400).json({message:error.details[0].message})
    } 
  
  }
  
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "request cant be empty" });
  }
  const { name, email, contact,password } = req.body;
  if (!name || !email ||!contact || !password) {
    return res
      .status(400)
      .json({ message: "name, email, contact,password  required" });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    db.query(
      "INSERT INTO users( name, email, contact, password) VALUES (?,?,?,?)",
      [name, email, contact, hash],
      (err, result) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "email arleady exist" });
          }
          return res.status(500).json({ message: 'database error' +err.message });
        }
        const user = {
          id: result.insertId,
          name,
          email,
          contact,
          role: "customer",
        };
        const token = generateToken(user);
        res.json({ user, token });
      },
    );
  } catch (e) {
    res.status(500).json({ message: 'database error'+e.message });
  }
});
// recyclebin
app.get("/api/admin/recycle-bin", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, 'material' AS type, deleted_at FROM materials WHERE deleted_at IS NOT NULL",
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch recycle bin items" });
  }
});

app.patch("/api/admin/recycle-bin/restore/:type/:id", async (req, res) => {
  const { type, id } = req.params;
  try {
    if (type === "material") {
      await db.query("UPDATE materials SET deleted_at = NULL WHERE id = ?", [
        id,
      ]);
    }
    res.status(200).json({ message: "Item restored successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Restore operation failed" });
  }
});

app.delete("/api/admin/recycle-bin/permanent/:type/:id", async (req, res) => {
  const { type, id } = req.params;
  try {
    if (type === "material") {
      await db.query("DELETE FROM materials WHERE id = ?", [id]);
    }
    res.status(200).json({ message: "Item permanently deleted!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Permanent deletion failed" });
  }
});
// register admin
app.post("/api/admin",authenticationToken, async (req, res) => {
  const { error } = userSchema.validate(req.body);
  {
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
  }
  if(!req.user||user.role!=='admin'){
    return res. status(403).json({message:'access denied'})
  }

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "request cant be empty" });
  }
  const { name, email, contact, password } = req.body;
  if (!name || !email || !contact || !password) {
    return res
      .status(400)
      .json({ message: "name, email, contact,password  required" });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    db.query(
      "INSERT INTO users( name, email, contact, password, role) VALUES (?,?,?,?,?)",
      [name, email, contact, hash,'admin'],
      (err, result) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "email arleady exist" });
          }
          return res
            .status(500)
            .json({ message: "database error" + err.message });
        }
        const admin = {
          id: result.insertId,
          name,
          email,
          contact,
          role: "admin",
        };
        const token = generateToken(admin);
        res.json({admin, token });
      },
    );
  } catch (e) {
    res.status(500).json({ message: "database error" + e.message });
  }
});


//login page of the users
app.post("/api/login", (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "request cant be empty" });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email and password required" });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      if (result.length === 0) {
        return res.status(401).json({ message: "invalid credentials" });
      }

      const user = result[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.status(403).json({ message: "invalid credentials" });
      }

      const token = generateToken(user);

      logActivity(
        user.id,
        "USER_LOGIN",
        `User ${user.name} logged into the system successfully`,
        req,
      );

      delete user.password;
      return res.json({ user, token });
    },
  );
});
 
// materials detals creation
app.post('/api/materials', authenticationToken, requireAdmin, (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "request cant be empty" });
  }
  const { name, description, price, image_url } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ message: "name and price are required" });
  }

  const userId = req.user.id;

    // If there's an accidental UNIQUE index on user_id, drop it so multiple materials can belong to same user
    db.query("SHOW INDEX FROM materials WHERE Column_name='user_id'", (idxErr, indexes) => {
      if (idxErr) {
        // proceed with insert even if we couldn't inspect indexes
        return doInsert();
      }

      const uniqueIndexes = (indexes || []).filter((i) => i.Non_unique === 0);
      if (!uniqueIndexes.length) return doInsert(name, description, price, image_url, userId, res);

      // Drop each unique key found on user_id (ignore errors)
      let i = 0;
      const dropNext = () => {
        if (i >= uniqueIndexes.length) return doInsert(name, description, price, image_url, userId, res);
        const keyName = uniqueIndexes[i].Key_name;
        db.query(`ALTER TABLE materials DROP INDEX \`${keyName}\``, (dropErr) => {
          i += 1;
          dropNext();
        });
      };
      dropNext();
    });
  });

  function doInsert(name,description,price, image_url,userId,res) {
    db.query(
      "INSERT INTO materials(name,description,price,image_url,user_id) VALUES(?,?,?,?,?)",
      [name, description || "", price||"", image_url || "", userId],
      (err, result) => {
        if (err) {
          
          return res.status(500).json({ message: err.message });
        }
        res.json({
          id: result.insertId,
          name,
          description,
          price,
          image_url,
          user_id: userId,
        });
      }
    );
  }


 app.get('/api/materials', authenticationToken, (req, res) => {
  db.query(
    'SELECT id, name, description, price, image_url, user_id FROM materials',
    (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json(results || []);
    }
  );
 });

// customer comment after service
app.post("/api/comments", authenticationToken, (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "request cant be empty" });
  }

  const { comment } = req.body;
  const userId = req.user.id;

  if (!comment || !comment.trim()) {
    return res.status(400).json({ message: "comment is required" });
  }

  // Imetumia 'comment' badala ya 'comment_text' kufanana na database yako
  db.query(
    "INSERT INTO comments (user_id, comment) VALUES (?, ?)",
    [userId, comment.trim()],
    (err, result) => {
      if (err) {
        console.error("Insert Error:", err.message);
        return res.status(500).json({ message: err.message });
      }

      logActivity(userId, "POST_COMMENT", `User posted a new comment`, req);

      return res.json({
        id: result.insertId,
        user_id: userId,
        comment: comment.trim(),
      });
    },
  );
});

app.get("/api/customer/my-comments", authenticationToken, (req, res) => {
  const userId = req.user.id;

  // Imetumia 'comment' badala ya 'comment_text'
  db.query(
    "SELECT id, user_id, comment, admin_reply, created_at, replied_at FROM comments WHERE user_id = ? ORDER BY id DESC",
    [userId],
    (err, results) => {
      if (err) {
        console.error("Fetch Error:", err.message);
        return res.status(500).json({ message: err.message });
      }
      return res.json(results || []);
    },
  );
});


app.get('/api/notifications', authenticationToken, (req, res) => {
  const userId = req.user.id;
  db.query(
    'SELECT id, title, message, type, status, created_at FROM notification WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json(results || []);
    }
  );
});

// insert notification request
 app. post('/api/notification', authenticationToken,(req,res)=>{
  if(!req.body||Object.keys(req.body).length===0){
    return res. status(400).json({message:'request cant be empty'})
  }
   const{title, message,type}=req.body
    const userId=req.user.id
     db.query('INSERT INTO notification(title,message,type,user_id) VALUES(?,?,?,?)',[title,message,type,userId],
      (err,result)=>{
        if(err) return res. status(500).json({message:err.message})
          res.json({id:result.insertId, title,message,type ,user_id:userId})
      }
     )
 })
 // retrive own notification detals
 app.get('/api/notification/:id',authenticationToken,(req,res)=>{
  const{id}=req.params
  const{id:userId,role}=req.user
  db.query('SELECT *FROM notification WHERE id=?',[id],(err,result)=>{
    if(err){
      return res. status(500).json({message:err.message})
    }
    if(result.length===0){
      return res.status(404).json({message:'data not found'})
    }
    const notification=result[0]
    if(role!=='customer'&& notification.user_id!==userId)
      return res. status(403).json({message:'access denied'})
    res.json(result)
  })
 })

 // confirmation of status of notification
 app.put('/api/notification/:id', authenticationToken,(req,res)=>{
  if(!req.body||Object.keys(req.body).length===0){
    return res. status(400).json({message:'request cant be empty'})
  }
   const{id}=req.params
   const{status}=req.body
   const{id:userId,role}=req.user
    db.query('SELECT * FROM notification WHERE id=?',[id],(err,result)=>{
      if(err){
        return res. status(500).json({message:err.message})
      }
      if(result.length===0){
        return res. status(404).json({message:'data not  found'})
      }
      const notification=result[0]
      if(!role=='admin'&&notification.user_id!==userId){
        return res. status(403).json({message:'access denied'})
      }
      db.query('UPDATE notification SET status=? WHERE id=?',[status,id],(err,result)=>{
        if(err){
          return res. status(500).json({message:err.message})

        }
        res.status(201).json({message:'confirmed'})
      })
    })
 })
// cart endpoints
app.get("/api/cart", authenticationToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT
      oi.id AS cart_item_id,
      oi.order_id,
      oi.material_id,
      oi.quantity,
      oi.unit_price,
      oi.subtotal,
      m.name AS material_name,
      m.description AS material_description,
      m.image_url AS material_image
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    LEFT JOIN materials m ON oi.material_id = m.id
    WHERE o.customer_id = ? AND o.status = 'pending'
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Cart Query Error:", err.message);
      return res.status(500).json({ message: "Database error fetching cart" });
    }

    // PROTECTION: Ensure results is strictly an array before processing
    if (!results || !Array.isArray(results)) {
      return res.json({ orderId: null, items: [], totalAmount: 0 });
    }

    // Process rows safely
    const items = results.map((row) => ({
      id: row.cart_item_id,
      order_id: row.order_id,
      material_id: row.material_id,
      material_name: row.material_name,
      material_description: row.material_description,
      image_url: row.material_image,
      quantity: row.quantity,
      unit_price: parseFloat(row.unit_price || 0),
      subtotal: parseFloat(row.subtotal || 0),
    }));

    const orderId = items.length > 0 ? items[0].order_id : null;
    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

    return res.json({ orderId, items, totalAmount });
  });
});
// add cart

app.post("/api/cart_item", authenticationToken, async (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "Request cannot be empty" });
  }

  const { material_id, quantity, unit_price } = req.body;
  const customer_id = req.user.id;

  if (!material_id || !quantity || !unit_price) {
    return res
      .status(400)
      .json({ message: "material_id, quantity, and unit_price are required" });
  }

  const subtotal = quantity * unit_price;

  try {
    const findOrderQuery =
      "SELECT id FROM orders WHERE customer_id = ? AND status = 'pending' LIMIT 1";

    db.query(findOrderQuery, [customer_id], (err, orders) => {
      if (err)
        return res
          .status(500)
          .json({ error: "Find Order Error: " + err.message });

      if (orders.length > 0) {
        saveItem(orders[0].id);
      } else {
        const createOrderQuery =
          "INSERT INTO orders (customer_id, status, total_amount) VALUES (?, 'pending', 0.00)";

        db.query(createOrderQuery, [customer_id], (createErr, result) => {
          if (createErr)
            return res
              .status(500)
              .json({ error: "Create Order Error: " + createErr.message });
          saveItem(result.insertId);
        });
      }
    });

    function saveItem(targetOrderId) {
      const sqlInsert =
        "INSERT INTO order_items (order_id, material_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)";
      const insertParams = [
        targetOrderId,
        material_id,
        quantity,
        unit_price,
        subtotal,
      ];

      db.query(sqlInsert, insertParams, (insertErr, insertResult) => {
        if (insertErr) {
          return res
            .status(500)
            .json({ error: "Insert Item Error: " + insertErr.message });
        }

        logActivity(
          customer_id,
          "CART_ADD_ITEM",
          `Added material ID ${material_id} (Qty: ${quantity}) to pending order #${targetOrderId}`,
          req,
        );

        res.status(201).json({
          message: "Item added to cart successfully",
          order_id: targetOrderId,
        });

        const sqlUpdate =
          "UPDATE orders SET total_amount = (total_amount + ?) WHERE id = ?";
        db.query(sqlUpdate, [subtotal, targetOrderId], (upErr) => {
          if (upErr)
            console.error(
              "Background total_amount update failed:",
              upErr.message,
            );
        });
      });
    }
  } catch (catchErr) {
    res.status(500).json({ error: catchErr.message });
  }
});

app.post("/api/order", authenticationToken, (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "Request body cannot be empty" });
  }

  const {
    total_amount,
    status,
    delivery_location,
    payment_method,
    order_date,
  } = req.body;

  if (total_amount === undefined) {
    return res.status(400).json({ message: "total_amount is required" });
  }

  const customer_id = req.user.id;
  const orderStatus = status || "pending";
  const dateValue = order_date ? new Date(order_date) : new Date();

  const sqlInsert = `
    INSERT INTO orders (customer_id, total_amount, status, delivery_location, payment_method, order_date) 
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const params = [
    customer_id,
    total_amount,
    orderStatus,
    delivery_location || "Not Specified",
    payment_method || "cash",
    dateValue,
  ];

  db.query(sqlInsert, params, (err, result) => {
    if (err) {
      console.error("Order Creation Database Error:", err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }

    const generatedOrderId = result.insertId;

    logActivity(
      customer_id,
      "CREATE_INITIAL_ORDER",
      `Created a new direct order #${generatedOrderId} with total amount of ${total_amount}`,
      req,
    );

    return res.status(201).json({
      id: generatedOrderId,
      orderId: generatedOrderId,
      customer_id: customer_id,
    });
  });
});
// place order by id
app.put("/api/order/:id", authenticationToken, (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "Request body cannot be empty" });
  }

  const orderId = req.params.id;
  const { status, delivery_location, payment_method } = req.body;
  const customer_id = req.user.id;

  if (!delivery_location) {
    return res.status(400).json({ message: "Delivery location is required" });
  }

  const sqlUpdate = `
    UPDATE orders 
    SET status = ?, delivery_location = ?, payment_method = ? 
    WHERE id = ? AND customer_id = ?
  `;

  const currentStatus = status || "placed";

  const params = [
    currentStatus,
    delivery_location,
    payment_method || "cash",
    orderId,
    customer_id,
  ];

  db.query(sqlUpdate, params, (err, result) => {
    if (err) {
      console.error(err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ message: "Order not found or unauthorized" });
    }

    logActivity(
      customer_id,
      "PLACE_ORDER",
      `Confirmed and placed order #${orderId}. Status: ${currentStatus}, Location: ${delivery_location}`,
      req,
    );

    return res.json({
      message: "Order placed successfully",
      orderId: orderId,
      customer_id: customer_id,
    });
  });
});
app.get("/api/customer/orders", authenticationToken, (req, res) => {
  const customer_id = req.user.id;

  const sql = `
    SELECT id, total_amount, status, delivery_location, payment_method, order_date 
    FROM orders 
    WHERE customer_id = ? 
    ORDER BY order_date DESC
  `;

  db.query(sql, [customer_id], (err, results) => {
    if (err) {
      console.error(err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }

    return res.json(results || []);
  });
});
app.get("/api/customer/orders", authenticationToken, (req, res) => {
  const customer_id = req.user.id;

  const sql = `
    SELECT id, total_amount, status, delivery_location, payment_method, order_date 
    FROM orders 
    WHERE customer_id = ? 
    ORDER BY order_date DESC
  `;

  db.query(sql, [customer_id], (err, results) => {
    if (err) {
      console.error(err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }

    return res.json(results || []);
  });
});
app.get("/api/admin/orders", authenticationToken, (req, res) => {
  const sql = `
    SELECT id, customer_id, total_amount, status, delivery_location, payment_method, order_date 
    FROM orders 
    ORDER BY order_date DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error(err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }
    return res.json(results || []);
  });
});

// update status
app.patch("/api/admin/orders/:id/status", authenticationToken, (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  const sql = "UPDATE orders SET status = ? WHERE id = ?";

  db.query(sql, [status, orderId], (err, result) => {
    if (err) {
      console.error(err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    logActivity(
      req.user.id,
      "ADMIN_UPDATE_STATUS",
      `Admin changed order #${orderId} status to ${status}`,
      req,
    );

    return res.json({
      message: "Order status updated successfully",
      orderId,
      status,
    });
  });
});
app.get("/api/admin/logs", authenticationToken, (req, res) => {
  const sql = `
    SELECT id, user_id, action, details, ip_address, created_at 
    FROM activity_logs 
    ORDER BY created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error(err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }
    return res.json(results || []);
  });
});
// admin comment
app.get("/api/admin/comments", authenticationToken, (req, res) => {
  // KAMA TABLE YAKO YA WATUMIAJI INAITWA 'customers', badilisha neno 'users' hapo chini kuwa 'customers'
  const sql = `
    SELECT 
      c.id, 
      c.user_id, 
      IFNULL(u.name, 'Unknown User') AS user_name, 
      IFNULL(u.email, 'N/A') AS user_email, 
      c.comment, 
      c.admin_reply, 
      c.created_at, 
      c.replied_at 
    FROM comments c
    LEFT JOIN users u ON c.user_id = u.id
    ORDER BY c.created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Admin Fetch Error:", err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }
    return res.json(results || []);
  });
});
// reply admin
app.put("/api/admin/comments/:id/reply", authenticationToken, (req, res) => {
  const commentId = req.params.id;
  const { admin_reply } = req.body; // <-- HAPA: Hakikisha inasomeka admin_reply na siyo reply pekee!

  if (!admin_reply) {
    return res.status(400).json({ message: "Reply text is required" });
  }

  const sql =
    "UPDATE comments SET admin_reply = ?, replied_at = NOW() WHERE id = ?";

  db.query(sql, [admin_reply, commentId], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: err.message });
    }
    return res.json({ message: "Reply submitted successfully" });
  });
});
// recyclebin
app.delete("/api/materials/:id", async (req, res) => {
  try {
    console.log("Attempting to PERMANENTLY delete ID:", req.params.id);

    // FIX: Tumeondoa mabano ya mraba [ ] hapa kwenye neno result
    const result = await db.query("DELETE FROM materials WHERE id = ?", [
      req.params.id,
    ]);

    console.log("Database result:", result);

    // Kwenye mysql2 ya kawaida, affectedRows inapatikana moja kwa moja
    // au ndani ya result[0] kama unatumia promise wrapper. Hii njia inalinda kote:
    const affected =
      result.affectedRows !== undefined
        ? result.affectedRows
        : result[0] && result[0].affectedRows;

    if (affected === 0) {
      return res
        .status(404)
        .json({ message: "No material found with this ID" });
    }

    res.status(200).json({ message: "Success" });
  } catch (err) {
    console.error("Database Error:", err);

    if (
      err.code === "ER_ROW_IS_CHILD_RESTRICT_2" ||
      err.code === "ER_ROW_IS_CHILD_RESTRICT"
    ) {
      return res.status(400).json({
        message:
          "not deleted!",
      });
    }

    res.status(500).json({ message: err.message });
  }
});
// admin comment
app.delete("/api/comments/:id", authenticationToken, (req, res) => {
  const commentId = req.params.id;
  const userId = req.user.id;
  const userRole = req.user.role;

  let sql = "";
  let params = [];

  if (userRole === "admin") {
    sql = "DELETE FROM comments WHERE id = ?";
    params = [commentId];
  } else {
    sql = "DELETE FROM comments WHERE id = ? AND user_id = ?";
    params = [commentId, userId];
  }

  db.query(sql, params, (err, result) => {
    if (err) {
      console.error(err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }

    if (result.affectedRows === 0) {
      return res
        .status(403)
        .json({ message: "Unauthorized or comment not found" });
    }

    logActivity(
      userId,
      "DELETE_COMMENT",
      `Comment #${commentId} was deleted by ${userRole}`,
      req,
    );

    return res.json({ message: "Comment deleted successfully" });
  });
});
// user audi
app.get("/api/admin/user-logs", authenticationToken, (req, res) => {
  const sql = `
    SELECT 
      l.id, 
      l.user_id, 
      u.name AS user_name, 
      u.email AS user_email,
      l.action, 
      l.details, 
      l.ip_address, 
      l.created_at 
    FROM activity_logs l
    JOIN users u ON l.user_id = u.id
    ORDER BY l.created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error(err.message);
      return res
        .status(500)
        .json({ message: "Database failure: " + err.message });
    }
    return res.json(results || []);
  });
});
// list orders for authenticated user (with details)
app.get('/api/orders', authenticationToken, (req, res) => {
  const customerId = req.user.id;
  const sql = `
    SELECT o.id, o.customer_id, o.total_amount, o.status, d.delivery_location, d.payment_method, d.order_date
    FROM orders o
    LEFT JOIN order_details d ON d.order_id = o.id
    WHERE o.customer_id = ?
    ORDER BY o.id DESC
  `;

  db.query(sql, [customerId], (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(results || []);
  });
});

// admin or owner can update order status/details
app.put('/api/order/:id', authenticationToken, (req, res) => {
  const { id } = req.params;
  const { status, delivery_location, payment_method } = req.body;
  const { id: userId, role } = req.user;

  // only admin or the customer who owns the order can update
  db.query('SELECT customer_id FROM orders WHERE id = ?', [id], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!rows.length) return res.status(404).json({ message: 'order not found' });
    const ownerId = rows[0].customer_id;
    if (role !== 'admin' && ownerId !== userId) return res.status(403).json({ message: 'access denied' });

    const updateOrder = (cb) => {
      if (typeof status !== 'undefined') {
        db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id], cb);
      } else cb(null);
    };

    updateOrder((uErr) => {
      if (uErr) return res.status(500).json({ message: uErr.message });

      
      db.query(detailsSql, (cErr) => {
        if (cErr) console.error('create details table error', cErr.message);

        const upsertDetails = 'REPLACE INTO order_details(order_id,delivery_location,payment_method,order_date) VALUES(?,?,?,COALESCE((SELECT order_date FROM order_details WHERE order_id=?), NOW()))';
        db.query(upsertDetails, [id, delivery_location || '', payment_method || '', id], (dErr) => {
          if (dErr) return res.status(500).json({ message: dErr.message });
          res.json({ message: 'order updated' });
        });
      });
    });
  });
});

// admin comment
app.put('/api/materials/:id', authenticationToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, image_url } = req.body;
    await db.query(
      'UPDATE materials SET name = ?, description = ?, price = ?, image_url = ? WHERE id = ?',
      [name, description, price, image_url, id]
    );
    res.status(200).json({ id: parseInt(id), name, description, price, image_url });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/materials/:id', authenticationToken, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM materials WHERE id = ?', [id]);
    res.status(200).json({ message: "Deleted successfully permanent" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});app.post("/api/inventory", authenticationToken, async (req, res) => {
  try {
    const { material_id, quantity, reorder_level } = req.body;
    const result = await db.query(
      "INSERT INTO inventory (material_id, quantity, reorder_level) VALUES (?, ?, ?)",
      [material_id, quantity, reorder_level],
    );
    // result[0] ina taarifa za insertion kama insertId
    const insertId = result[0].insertId;
    res
      .status(201)
      .json({ id: insertId, material_id, quantity, reorder_level });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put("/api/inventory/:id", authenticationToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { material_id, quantity, reorder_level } = req.body;
    await db.query(
      "UPDATE inventory SET material_id = ?, quantity = ?, reorder_level = ? WHERE id = ?",
      [material_id, quantity, reorder_level, id],
    );
    res
      .status(200)
      .json({ id: parseInt(id), material_id, quantity, reorder_level });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


app.get(
  ["/api/inventory-statistic", "/api/inventory-statistics"],
  (req, res) => {
    
    db.query(
      `
    SELECT DATE(order_date) as date, SUM(total_amount) as total_sold 
    FROM orders
    GROUP BY DATE(order_date)
    ORDER BY DATE(order_date) ASC
  `,
      (err1, trendRows) => {
        if (err1) console.error("Trend Query Error:", err1.message);
        const trendResult = trendRows || [];

        
        db.query(
          `
      SELECT m.id, m.name as material_id, COALESCE(SUM(oi.quantity), 0) as total_quantity
      FROM materials m
      LEFT JOIN order_items oi ON m.id = oi.material_id
      GROUP BY m.id, m.name
      ORDER BY total_quantity DESC
      LIMIT 5
    `,
          (err2, topRows) => {
            if (err2) console.error("Top Materials Query Error:", err2.message);
            const topResult = topRows || [];

            
            db.query(
              `
        SELECT m.id, m.name as material_id, COALESCE(SUM(oi.quantity), 0) as total_quantity
        FROM materials m
        LEFT JOIN order_items oi ON m.id = oi.material_id
        GROUP BY m.id, m.name
        ORDER BY total_quantity ASC
        LIMIT 5
      `,
              (err3, leastRows) => {
                if (err3)
                  console.error("Least Materials Query Error:", err3.message);
                const leastResult = leastRows || [];

                // Hapa tunatuma majibu sasa baada ya data zote kukamilika bila circular error yoyote!
                return res.status(200).json({
                  dailyTrend: Array.isArray(trendResult) ? trendResult : [],
                  topMaterials: Array.isArray(topResult) ? topResult : [],
                  lessMaterials: Array.isArray(leastResult) ? leastResult : [],
                });
              },
            );
          },
        );
      },
    );
  },
);
app.delete("/api/inventory/:id", authenticationToken, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("DELETE FROM inventory WHERE id = ?", [id]);
    res.status(200).json({ message: "Deleted successfully permanent" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// admin: list all orders with details
app.get('/api/admin/orders', authenticationToken, (req, res) => {
  const { role } = req.user;
  if (role !== 'admin') return res.status(403).json({ message: 'admin access required' });

  const sql = `
    SELECT o.id, o.customer_id, o.total_amount, o.status, d.delivery_location, d.payment_method, d.order_date, u.name AS customer_name, u.email
    FROM orders o
    LEFT JOIN order_details d ON d.order_id = o.id
    LEFT JOIN users u ON u.id = o.customer_id
    ORDER BY o.id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(results || []);
  });
});

registerAdminRoutes(app, db, authenticationToken);
registerCustomerRoutes(app, db, authenticationToken);

app.listen(port, () => {
  console.log(`listenning on http://localhost:${port}`);
});
 