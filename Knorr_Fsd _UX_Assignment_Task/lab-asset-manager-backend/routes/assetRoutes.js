const express = require("express");
const {
  getAssets,
  getAssetById,
  addAsset,
  updateAsset,
  deleteAsset
} = require("../controllers/assetController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// ✅ Anyone logged in can view assets
router.get("/", authMiddleware, getAssets);
router.get("/:id", authMiddleware, getAssetById);

// 🔒 Admin-only actions
router.post("/", authMiddleware, roleMiddleware("admin"), addAsset);
router.put("/:id", authMiddleware, roleMiddleware("admin"), updateAsset);
router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteAsset);

module.exports = router;

