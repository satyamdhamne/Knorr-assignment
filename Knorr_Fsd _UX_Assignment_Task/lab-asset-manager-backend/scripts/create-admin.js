const pool = require("../config/db");
const bcrypt = require("bcrypt");

const createAdminUser = async () => {
  try {
    console.log("Creating admin user...");
    
    const adminEmail = "sam@admin.com";
    const adminPassword = "Sam@1234";
    const firstName = "Sam";
    const lastName = "Admin";
    
    // Check if admin already exists
    const [existingAdmin] = await pool.query("SELECT * FROM users WHERE email = ?", [adminEmail]);
    if (existingAdmin.length > 0) {
      console.log("Admin user already exists!");
      return;
    }
    
    // Hash the password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    // Insert admin user
    const [result] = await pool.query(
      "INSERT INTO users (email, password, firstName, lastName, role, isActive) VALUES (?, ?, ?, ?, 'admin', true)",
      [adminEmail, hashedPassword, firstName, lastName]
    );
    
    console.log("Admin user created successfully!");
    console.log("Email:", adminEmail);
    console.log("Password:", adminPassword);
    console.log("Role: admin");
    console.log("User ID:", result.insertId);
    
  } catch (error) {
    console.error("Error creating admin user:", error);
  } finally {
    process.exit(0);
  }
};

createAdminUser();
