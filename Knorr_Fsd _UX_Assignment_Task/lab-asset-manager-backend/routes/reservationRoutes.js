const express = require("express");
const {
  getReservations,
  getReservationById,
  createReservation,
  updateReservation,
  deleteReservation,
  approveReservation,
  rejectReservation,
  completeReservation,
  cancelReservation,
  triggerStatusUpdate
} = require("../controllers/reservationController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// ✅ All users must be logged in
router.get("/", authMiddleware, getReservations);
router.get("/:id", authMiddleware, getReservationById);
router.post("/", authMiddleware, createReservation);
router.put("/:id", authMiddleware, updateReservation);
router.delete("/:id", authMiddleware, deleteReservation);

// Admin-only reservation actions
router.patch("/:id/approve", authMiddleware, roleMiddleware("admin"), approveReservation);
router.patch("/:id/reject", authMiddleware, roleMiddleware("admin"), rejectReservation);
router.patch("/:id/complete", authMiddleware, roleMiddleware("admin"), completeReservation);

// Cancel reservation (users can cancel their own, admins can cancel any)
router.patch("/:id/cancel", authMiddleware, cancelReservation);

// Admin utility endpoint
router.post("/update-statuses", authMiddleware, roleMiddleware("admin"), triggerStatusUpdate);

module.exports = router;