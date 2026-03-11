const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");
const bcrypt = require('bcryptjs');

const app = express();

/* ===========================
   MIDDLEWARE
=========================== */
app.use(cors());
app.use(express.json());

/* ===========================
   DATABASE CONNECTION
=========================== */
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "account_db",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed:", err);
    return;
  }
  console.log("✅ Connected to MySQL");
});

/* ===========================
   STATIC FILES (IMAGES)
=========================== */
app.use(
  "/uploads",
  express.static("C:/xampp/htdocs/oop/uploads")
);

/* ===========================
   HELPER FUNCTION
=========================== */
const getBaseUrl = (req) => {
  return `${req.protocol}://${req.get("host")}`;
};

/* ===========================
   GET ALL MOVIES
=========================== */
app.get("/api/movies", (req, res) => {
  const sql = "SELECT * FROM movies";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Fetch movies error:", err);
      return res.status(500).json({ error: "Failed to fetch movies" });
    }

    const baseUrl = getBaseUrl(req);

    const movies = results.map((movie) => ({
      ...movie,
      image: movie.image
        ? `${baseUrl}/uploads/${movie.image}`
        : null,
    }));

    res.json(movies);
  });
});

/* ===========================
   GET MOVIE BY ID
=========================== */
app.get("/api/movies/:id", (req, res) => {
  const { id } = req.params;
  const sql = "SELECT * FROM movies WHERE id = ?";

  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error("❌ Fetch movie error:", err);
      return res.status(500).json({ error: "Failed to fetch movie" });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Movie not found" });
    }

    const baseUrl = getBaseUrl(req);

    const movie = {
      ...results[0],
      image: results[0].image
        ? `${baseUrl}/uploads/${results[0].image}`
        : null,
      director_image: results[0].director_image
        ? `${baseUrl}/uploads/${results[0].director_image}`
        : null,
      cast_image: results[0].cast_image
        ? results[0].cast_image
        : null,
    };

    res.json(movie);
  });
});

/* ===========================
   GET ALL CINEMAS
=========================== */
app.get("/api/cinemas", (req, res) => {
  const sql = "SELECT * FROM cinemas";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Fetch cinemas error:", err);
      return res.status(500).json({ error: "Failed to fetch cinemas" });
    }

    res.json(results);
  });
});

/* ===========================
   GET SCHEDULES (OPTIONAL FILTER)
=========================== */
app.get("/api/schedules", (req, res) => {
  const { movie_id } = req.query;

  let sql = "SELECT * FROM schedules";
  const params = [];

  if (movie_id) {
    sql += " WHERE movie_id = ?";
    params.push(movie_id);
  }

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("❌ Fetch schedules error:", err);
      return res.status(500).json({ error: "Failed to fetch schedules" });
    }

    res.json(results);
  });
});

/* ===========================
   GET ALL FOOD CATEGORIES
=========================== */
app.get("/api/food-categories", (req, res) => {
  const sql = "SELECT * FROM food_categories ORDER BY name";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Fetch food categories error:", err);
      return res.status(500).json({ error: "Failed to fetch food categories" });
    }

    const baseUrl = getBaseUrl(req);
    
    const categories = results.map((category) => ({
      ...category,
      image_path: category.image_path
        ? `${baseUrl}/uploads/${category.image_path}`
        : null,
    }));

    res.json(categories);
  });
});

/* ===========================
   GET ALL FOODS (WITH CATEGORY INFO)
=========================== */
app.get("/api/foods", (req, res) => {
  const { category_id } = req.query;

  let sql = `
    SELECT f.*, fc.name as category_name 
    FROM foods f
    LEFT JOIN food_categories fc ON f.category_id = fc.id
  `;
  
  const params = [];

  if (category_id) {
    sql += " WHERE f.category_id = ?";
    params.push(category_id);
  }

  sql += " ORDER BY fc.name, f.name";

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("❌ Fetch foods error:", err);
      return res.status(500).json({ error: "Failed to fetch foods" });
    }

    const baseUrl = getBaseUrl(req);
    
    const foods = results.map((food) => ({
      ...food,
      image_path: food.image_path
        ? `${baseUrl}/uploads/${food.image_path}`
        : null,
    }));

    res.json(foods);
  });
});

/* ===========================
   GET FOODS BY CATEGORY
=========================== */
app.get("/api/foods/category/:categoryId", (req, res) => {
  const { categoryId } = req.params;
  
  const sql = `
    SELECT f.*, fc.name as category_name 
    FROM foods f
    LEFT JOIN food_categories fc ON f.category_id = fc.id
    WHERE f.category_id = ?
    ORDER BY f.name
  `;

  db.query(sql, [categoryId], (err, results) => {
    if (err) {
      console.error("❌ Fetch foods by category error:", err);
      return res.status(500).json({ error: "Failed to fetch foods by category" });
    }

    const baseUrl = getBaseUrl(req);
    
    const foods = results.map((food) => ({
      ...food,
      image_path: food.image_path
        ? `${baseUrl}/uploads/${food.image_path}`
        : null,
    }));

    res.json(foods);
  });
});

/* ===========================
   USER LOGIN (WITH BCRYPTJS COMPATIBILITY)
   Works with both PHP ($2y$) and Node.js ($2b$) hashes
=========================== */
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({ 
      success: false, 
      message: "Email and password are required" 
    });
  }

  // Get user by email
  const sql = "SELECT id, fullname, email, password, profile_picture FROM users WHERE email = ?";
  
  db.query(sql, [email], (err, results) => {
    if (err) {
      console.error("❌ Login error:", err);
      return res.status(500).json({ 
        success: false, 
        message: "Database error occurred" 
      });
    }

    if (results.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid email or password" 
      });
    }

    const user = results[0];
    
    // bcryptjs works with both $2y$ (PHP) and $2b$ (Node.js) hashes
    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) {
        console.error("❌ Bcrypt compare error:", err);
        return res.status(500).json({ 
          success: false, 
          message: "Authentication error" 
        });
      }

      if (!isMatch) {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid email or password" 
        });
      }

      // Login successful
      const baseUrl = getBaseUrl(req);
      const profilePicture = user.profile_picture 
        ? `${baseUrl}/uploads/${user.profile_picture}`
        : null;

      res.json({
        success: true,
        message: "Login successful",
        user: {
          id: user.id,
          fullname: user.fullname,
          email: user.email,
          profile_picture: profilePicture
        }
      });
    });
  });
});

/* ===========================
   USER REGISTRATION (SIGNUP WITH BCRYPTJS)
=========================== */
app.post("/api/signup", (req, res) => {
  const { fullname, email, password } = req.body;

  // Validation
  if (!fullname || !email || !password) {
    return res.status(400).json({ 
      success: false, 
      message: "All fields are required" 
    });
  }

  if (password.length < 6) {
    return res.status(400).json({ 
      success: false, 
      message: "Password must be at least 6 characters" 
    });
  }

  // Check if email already exists
  const checkSql = "SELECT id FROM users WHERE email = ?";
  db.query(checkSql, [email], (err, results) => {
    if (err) {
      console.error("❌ Signup check error:", err);
      return res.status(500).json({ 
        success: false, 
        message: "Database error occurred" 
      });
    }

    if (results.length > 0) {
      return res.status(409).json({ 
        success: false, 
        message: "Email already registered" 
      });
    }

    // Hash the password before storing
    const saltRounds = 10;
    bcrypt.hash(password, saltRounds, (err, hashedPassword) => {
      if (err) {
        console.error("❌ Bcrypt hash error:", err);
        return res.status(500).json({ 
          success: false, 
          message: "Error processing password" 
        });
      }

      // Insert new user with hashed password
      const insertSql = "INSERT INTO users (fullname, email, password, profile_picture) VALUES (?, ?, ?, 'default.png')";
      
      db.query(insertSql, [fullname, email, hashedPassword], (err, result) => {
        if (err) {
          console.error("❌ Signup insert error:", err);
          return res.status(500).json({ 
            success: false, 
            message: "Failed to create account" 
          });
        }

        res.json({
          success: true,
          message: "Account created successfully",
          userId: result.insertId
        });
      });
    });
  });
});

/* ===========================
   DEBUG: CHECK PASSWORD FORMAT
   Visit: http://192.168.68.106:3000/api/debug-password/:email
=========================== */
app.get("/api/debug-password/:email", (req, res) => {
  const { email } = req.params;
  
  const sql = "SELECT id, email, password FROM users WHERE email = ?";
  db.query(sql, [email], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Database error", details: err.message });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    
    const user = results[0];
    const hash = user.password;
    
    // Determine hash format
    let hashFormat = "Unknown";
    if (hash.startsWith('$2y$')) hashFormat = "PHP bcrypt ($2y$)";
    else if (hash.startsWith('$2b$')) hashFormat = "Node.js bcrypt ($2b$)";
    else if (hash.startsWith('$2a$')) hashFormat = "Legacy bcrypt ($2a$)";
    
    res.json({
      email: user.email,
      hash_prefix: hash.substring(0, 7),
      hash_format: hashFormat,
      full_hash: hash,
      note: "bcryptjs works with all these formats"
    });
  });
});

/* ===========================
   CREATE TEST USER (COMPATIBLE WITH BOTH SYSTEMS)
   Visit: http://192.168.68.106:3000/api/create-test-user
=========================== */
app.get("/api/create-test-user", (req, res) => {
  const testEmail = "test@example.com";
  const testPassword = "password123";
  const testName = "Test User";
  
  // First check if test user already exists
  const checkSql = "SELECT id FROM users WHERE email = ?";
  db.query(checkSql, [testEmail], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Database error", details: err.message });
    }

    if (results.length > 0) {
      return res.json({ 
        message: "Test user already exists", 
        email: testEmail, 
        password: testPassword,
        note: "Use these credentials to login from any platform"
      });
    }

    // Create new test user with bcryptjs (compatible with both PHP and Node.js)
    bcrypt.hash(testPassword, 10, (err, hash) => {
      if (err) {
        return res.status(500).json({ error: "Hash error", details: err.message });
      }
      
      const insertSql = "INSERT INTO users (fullname, email, password, profile_picture) VALUES (?, ?, ?, 'default.png')";
      db.query(insertSql, [testName, testEmail, hash], (err, result) => {
        if (err) {
          return res.status(500).json({ error: "Insert error", details: err.message });
        }
        
        res.json({ 
          success: true,
          message: "Test user created successfully (compatible with all platforms)", 
          email: testEmail, 
          password: testPassword,
          hash_format: hash.substring(0, 7),
          userId: result.insertId
        });
      });
    });
  });
});

/* ===========================
   API 404 HANDLER
=========================== */
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found" });
});

/* ===========================
   START SERVER
=========================== */
const PORT = 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log("=".repeat(50));
  console.log(`🚀 Server running on port ${PORT}`);
  console.log("=".repeat(50));
  console.log(`📱 Test user: http://192.168.68.106:${PORT}/api/create-test-user`);
  console.log(`🔑 Test credentials: test@example.com / password123`);
  console.log(`🔍 Debug password: http://192.168.68.106:${PORT}/api/debug-password/user1@gmail.com`);
  console.log("=".repeat(50));
  console.log("✅ bcryptjs is compatible with:");
  console.log("   - PHP bcrypt hashes ($2y$)");
  console.log("   - Node.js bcrypt hashes ($2b$)");
  console.log("   - Legacy bcrypt hashes ($2a$)");
  console.log("=".repeat(50));
});