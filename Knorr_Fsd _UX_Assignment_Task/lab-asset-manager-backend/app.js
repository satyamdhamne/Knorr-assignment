const express = require("express");
const cors = require("cors");
require("dotenv").config();
const config = require("./config");

const userRoutes = require("./routes/userRoutes");
const assetRoutes = require("./routes/assetRoutes");
const reservationRoutes = require("./routes/reservationRoutes");

// Import reservation controller for automatic updates
const { updateExpiredReservations } = require("./controllers/reservationController");

const app = express();

// CORS Configuration for frontend integration
app.use(cors(config.cors));

app.use(express.json());

// Routes
app.use("/api/auth", userRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/reservations", reservationRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Backend server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Start Server
const PORT = config.server.port;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔐 JWT Secret configured: ${config.jwt.secret ? 'Yes' : 'No'}`);
  
  // Set up automatic status updates every hour
  setInterval(async () => {
    console.log('🔄 Running automatic reservation status update...');
    await updateExpiredReservations();
  }, 60 * 60 * 1000); // Run every hour
  
  // Run once on startup
  setTimeout(async () => {
    console.log('🔄 Running initial reservation status update...');
    await updateExpiredReservations();
  }, 5000); // Wait 5 seconds after startup
});
