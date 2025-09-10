const express = require("express");
const db = require("./config/db");
require("dotenv").config();

const app = express();
app.use(express.json());

// Test DB
app.get('/test-db', async (req, res) => {
  try {
    const connection = await db.getConnection();
    await connection.query('SELECT 1');
    connection.release();
    res.json({ message: 'Database connection successful!' });
  } catch (error) {
    res.status(500).json({ 
      message: 'Database connection failed', 
      error: error.message 
    });
  }
});

// Import routes
// authRoutes.js was missing; use existing userRoutes for auth endpoints
app.use("/api/auth", require("./routes/userRoutes"));
app.use("/api/assets", require("./routes/assetRoutes"));
app.use("/api/reservations", require("./routes/reservationRoutes"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
