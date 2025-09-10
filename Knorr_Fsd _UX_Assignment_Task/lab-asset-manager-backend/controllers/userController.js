const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const config = require("../config");

// Register new user (role = user by default)
const registerUser = async (req, res) => {
  const { email, password, firstName, lastName } = req.body;
  try {
    // Check if user already exists
    const [existingUser] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    if (existingUser.length > 0) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Generate unique username from email (part before @)
    let username = email.split('@')[0];
    
    // Check if username already exists and make it unique
    let counter = 1;
    let originalUsername = username;
    while (true) {
      const [existingUsername] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
      if (existingUsername.length === 0) {
        break; // Username is available
      }
      username = `${originalUsername}${counter}`;
      counter++;
    }

    const [result] = await pool.query(
      "INSERT INTO users (username, email, password, firstName, lastName, role, isActive) VALUES (?, ?, ?, ?, ?, 'user', true)",
      [username, email, hashedPassword, firstName, lastName]
    );

    // Get the created user (using only existing columns)
    const [newUser] = await pool.query("SELECT id, username, email, firstName, lastName, role, isActive, created_at FROM users WHERE id = ?", [result.insertId]);
    
    const token = jwt.sign(
      { id: newUser[0].id, role: newUser[0].role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    res.status(201).json({ 
      message: "User registered successfully", 
      token,
      user: newUser[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error registering user" });
  }
};

// Login user
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) return res.status(400).json({ message: "User not found" });

    const user = rows[0];
    
    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ message: "Account is deactivated" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    // Return user data without password (using only existing columns)
    const userData = {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.created_at
    };

    res.json({ 
      message: "Login successful", 
      token, 
      user: userData 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error logging in" });
  }
};

// Get all users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, username, email, firstName, lastName, role, isActive, created_at, updatedAt FROM users ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching users" });
  }
};

// Get user by ID (Admin only)
const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query("SELECT id, username, email, firstName, lastName, role, isActive, created_at, updatedAt FROM users WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching user" });
  }
};

// Update user role (Admin only)
const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  
  try {
    // Check if user exists
    const [userRows] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
    if (userRows.length === 0) return res.status(404).json({ message: "User not found" });

    // Prevent admin from demoting themselves
    if (userRows[0].id === req.user.id && role === 'user') {
      return res.status(400).json({ message: "Cannot demote yourself from admin role" });
    }

    await pool.query("UPDATE users SET role = ? WHERE id = ?", [role, id]);
    
    // Get updated user
    const [updatedUser] = await pool.query("SELECT id, username, email, firstName, lastName, role, isActive, created_at, updatedAt FROM users WHERE id = ?", [id]);
    
    res.json({ 
      message: "User role updated successfully",
      user: updatedUser[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating user role" });
  }
};

// Toggle user status (Admin only)
const toggleUserStatus = async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;
  
  try {
    // Check if user exists
    const [userRows] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
    if (userRows.length === 0) return res.status(404).json({ message: "User not found" });

    // Prevent admin from deactivating themselves
    if (userRows[0].id === req.user.id && !isActive) {
      return res.status(400).json({ message: "Cannot deactivate yourself" });
    }

    await pool.query("UPDATE users SET isActive = ? WHERE id = ?", [isActive, id]);
    
    // Get updated user
    const [updatedUser] = await pool.query("SELECT id, username, email, firstName, lastName, role, isActive, created_at, updatedAt FROM users WHERE id = ?", [id]);
    
    res.json({ 
      message: "User status updated successfully",
      user: updatedUser[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating user status" });
  }
};

// Delete user (Admin only)
const deleteUser = async (req, res) => {
  const { id } = req.params;
  
  try {
    // Check if user exists
    const [userRows] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
    if (userRows.length === 0) return res.status(404).json({ message: "User not found" });

    // Prevent admin from deleting themselves
    if (userRows[0].id === req.user.id) {
      return res.status(400).json({ message: "Cannot delete yourself" });
    }

    await pool.query("DELETE FROM users WHERE id = ?", [id]);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting user" });
  }
};

module.exports = { 
  registerUser, 
  loginUser, 
  getAllUsers, 
  getUserById, 
  updateUserRole, 
  toggleUserStatus, 
  deleteUser 
};