const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query("SELECT 1");
    console.log("Successfully connected to lab_asset_manager database");
    connection.release();
    return true;
  } catch (error) {
    console.error("Database connection error:", {
      code: error.code,
      message: error.message,
      stack: error.stack,
    });
    return false;
  }
};

testConnection();

module.exports = pool;

