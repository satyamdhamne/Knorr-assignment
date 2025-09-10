const express = require("express");
const { 
  registerUser, 
  loginUser, 
  getAllUsers, 
  getUserById, 
  updateUserRole, 
  toggleUserStatus, 
  deleteUser 
} = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Admin-only routes
router.get("/", authMiddleware, roleMiddleware("admin"), getAllUsers);
router.get("/:id", authMiddleware, roleMiddleware("admin"), getUserById);
router.patch("/:id/role", authMiddleware, roleMiddleware("admin"), updateUserRole);
router.patch("/:id/status", authMiddleware, roleMiddleware("admin"), toggleUserStatus);
router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteUser);

module.exports = router;
