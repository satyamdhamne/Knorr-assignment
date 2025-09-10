const pool = require("../config/db");

// Get all reservations (Admin can see all, user can only see their own)
const getReservations = async (req, res) => {
  try {
    let query = `
      SELECT 
        r.*,
        a.name as asset_name,
        a.location as asset_location,
        a.category as asset_category,
        u.firstName,
        u.lastName,
        u.email
      FROM reservations r
      JOIN assets a ON r.asset_id = a.id
      JOIN users u ON r.user_id = u.id
    `;
    let params = [];

    if (req.user.role !== "admin") {
      query += " WHERE r.user_id = ?";
      params.push(req.user.id);
    }

    query += " ORDER BY r.start_date DESC";

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching reservations" });
  }
};

// Get reservation by ID
const getReservationById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [rows] = await pool.query(`
      SELECT 
        r.*,
        a.name as asset_name,
        a.location as asset_location,
        a.category as asset_category,
        u.firstName,
        u.lastName,
        u.email
      FROM reservations r
      JOIN assets a ON r.asset_id = a.id
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    // Check if user can access this reservation
    if (req.user.role !== "admin" && rows[0].user_id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to view this reservation" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching reservation" });
  }
};

// Create reservation
const createReservation = async (req, res) => {
  const { asset_id, start_date, end_time, purpose, notes } = req.body;

  try {
    // Validate required fields
    if (!asset_id || !start_date || !end_time || !purpose) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Validate dates
    const startDate = new Date(start_date);
    const endDate = new Date(end_time);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      return res.status(400).json({ message: "Start date cannot be in the past" });
    }

    if (endDate <= startDate) {
      return res.status(400).json({ message: "End date must be after start date" });
    }

    // Check if asset exists and is available
    const [assetRows] = await pool.query("SELECT * FROM assets WHERE id = ?", [asset_id]);
    if (assetRows.length === 0) {
      return res.status(404).json({ message: "Asset not found" });
    }

    if (assetRows[0].status !== 'available') {
      return res.status(400).json({ message: "Asset is not available for reservation" });
    }

    // Check for time conflicts - using correct column names from your schema
    const [conflicts] = await pool.query(
      `SELECT * FROM reservations
       WHERE asset_id = ?
       AND status IN ('pending', 'approved')
       AND (
         (start_date <= ? AND end_time >= ?) OR
         (start_date <= ? AND end_time >= ?) OR
         (? <= start_date AND ? >= end_time)
       )`,
      [asset_id, start_date, start_date, end_time, end_time, start_date, end_time]
    );

    if (conflicts.length > 0) {
      return res.status(400).json({ message: "Asset already reserved for this time period" });
    }

    // Create reservation - using correct column names from your schema
    const [result] = await pool.query(
      "INSERT INTO reservations (user_id, asset_id, start_date, end_time, purpose, notes, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')",
      [req.user.id, asset_id, start_date, end_time, purpose, notes || '']
    );

    // Get the created reservation with asset details
    const [newReservation] = await pool.query(`
      SELECT 
        r.*,
        a.name as asset_name,
        a.location as asset_location,
        a.category as asset_category
      FROM reservations r
      JOIN assets a ON r.asset_id = a.id
      WHERE r.id = ?
    `, [result.insertId]);

    res.status(201).json({ 
      message: "Reservation created successfully", 
      reservation: newReservation[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating reservation" });
  }
};

// Update reservation (only owner or admin)
const updateReservation = async (req, res) => {
  const { id } = req.params;
  const { start_date, end_time, purpose, notes, status } = req.body;

  try {
    const [rows] = await pool.query("SELECT * FROM reservations WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Reservation not found" });

    const reservation = rows[0];

    // Only owner or admin can update
    if (reservation.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Validate dates if provided
    if (start_date && end_time) {
      const startDate = new Date(start_date);
      const endDate = new Date(end_time);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (startDate < today) {
        return res.status(400).json({ message: "Start date cannot be in the past" });
      }

      if (endDate <= startDate) {
        return res.status(400).json({ message: "End date must be after start date" });
      }

      // Check for time conflicts (excluding current reservation) - using correct column names
      const [conflicts] = await pool.query(
        `SELECT * FROM reservations
         WHERE asset_id = ?
         AND id != ?
         AND status IN ('pending', 'approved')
         AND (
           (start_date <= ? AND end_time >= ?) OR
           (start_date <= ? AND end_time >= ?) OR
           (? <= start_date AND ? >= end_time)
         )`,
        [reservation.asset_id, id, start_date, start_date, end_time, end_time, start_date, end_time]
      );

      if (conflicts.length > 0) {
        return res.status(400).json({ message: "Asset already reserved for this time period" });
      }
    }

    // Update reservation - using correct column names
    await pool.query(
      "UPDATE reservations SET start_date = ?, end_time = ?, purpose = ?, notes = ?, status = ? WHERE id = ?",
      [
        start_date || reservation.start_date,
        end_time || reservation.end_time,
        purpose || reservation.purpose,
        notes !== undefined ? notes : reservation.notes,
        status || reservation.status,
        id
      ]
    );

    // Get updated reservation
    const [updatedReservation] = await pool.query(`
      SELECT 
        r.*,
        a.name as asset_name,
        a.location as asset_location,
        a.category as asset_category
      FROM reservations r
      JOIN assets a ON r.asset_id = a.id
      WHERE r.id = ?
    `, [id]);

    res.json({ 
      message: "Reservation updated successfully",
      reservation: updatedReservation[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating reservation" });
  }
};

// Delete reservation (only owner or admin)
const deleteReservation = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query("SELECT * FROM reservations WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Reservation not found" });

    const reservation = rows[0];

    if (reservation.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    await pool.query("DELETE FROM reservations WHERE id = ?", [id]);
    res.json({ message: "Reservation deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting reservation" });
  }
};

// Approve reservation (Admin only)
const approveReservation = async (req, res) => {
  const { id } = req.params;
  
  try {
    console.log(`🔍 Approving reservation ID: ${id}`);
    console.log(`📨 Request method: ${req.method}`);
    console.log(`📨 Request body:`, req.body);
    console.log(`📨 Request params:`, req.params);
    
    const [rows] = await pool.query("SELECT * FROM reservations WHERE id = ?", [id]);
    if (rows.length === 0) {
      console.log(`❌ Reservation not found: ${id}`);
      return res.status(404).json({ message: "Reservation not found" });
    }

    const reservation = rows[0];
    console.log(`📋 Current reservation status: ${reservation.status}`);
    
    if (reservation.status !== 'pending') {
      console.log(`❌ Cannot approve reservation with status: ${reservation.status}`);
      return res.status(400).json({ message: "Only pending reservations can be approved" });
    }

    console.log(`✅ Updating reservation ${id} to approved`);
    await pool.query("UPDATE reservations SET status = 'approved' WHERE id = ?", [id]);

    // Update asset status to reserved
    console.log(`🔒 Updating asset ${reservation.asset_id} to reserved`);
    await pool.query("UPDATE assets SET status = 'reserved' WHERE id = ?", [reservation.asset_id]);

    // Get updated reservation with details
    const [updatedReservation] = await pool.query(
      `SELECT 
        r.*,
        a.name as asset_name,
        a.location as asset_location,
        a.category as asset_category,
        u.firstName,
        u.lastName,
        u.email
      FROM reservations r
      JOIN assets a ON r.asset_id = a.id
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?`,
      [id]
    );

    console.log(`🎉 Successfully approved reservation ${id}`);
    res.json(updatedReservation[0]);
  } catch (err) {
    console.error('❌ Error approving reservation:', err);
    res.status(500).json({ message: "Error approving reservation" });
  }
};

// Reject reservation (Admin only)
const rejectReservation = async (req, res) => {
  const { id } = req.params;
  
  try {
    console.log(`🔍 Rejecting reservation ID: ${id}`);
    console.log(`📨 Request method: ${req.method}`);
    console.log(`📨 Request body:`, req.body);
    console.log(`📨 Request params:`, req.params);
    
    const [rows] = await pool.query("SELECT * FROM reservations WHERE id = ?", [id]);
    if (rows.length === 0) {
      console.log(`❌ Reservation not found: ${id}`);
      return res.status(404).json({ message: "Reservation not found" });
    }

    const reservation = rows[0];
    console.log(`📋 Current reservation status: ${reservation.status}`);
    
    if (reservation.status !== 'pending') {
      console.log(`❌ Cannot reject reservation with status: ${reservation.status}`);
      return res.status(400).json({ message: "Only pending reservations can be rejected" });
    }

    console.log(`✅ Updating reservation ${id} to rejected`);
    await pool.query("UPDATE reservations SET status = 'rejected' WHERE id = ?", [id]);

    // Get updated reservation with details
    const [updatedReservation] = await pool.query(
      `SELECT 
        r.*,
        a.name as asset_name,
        a.location as asset_location,
        a.category as asset_category,
        u.firstName,
        u.lastName,
        u.email
      FROM reservations r
      JOIN assets a ON r.asset_id = a.id
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?`,
      [id]
    );

    console.log(`🎉 Successfully rejected reservation ${id}`);
    res.json(updatedReservation[0]);
  } catch (err) {
    console.error('❌ Error rejecting reservation:', err);
    res.status(500).json({ message: "Error rejecting reservation" });
  }
};

// Complete reservation (Admin only)
const completeReservation = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [rows] = await pool.query("SELECT * FROM reservations WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Reservation not found" });

    const reservation = rows[0];
    if (reservation.status !== 'approved') {
      return res.status(400).json({ message: "Only approved reservations can be completed" });
    }

    await pool.query("UPDATE reservations SET status = 'completed' WHERE id = ?", [id]);

    // Update asset status to available
    await pool.query("UPDATE assets SET status = 'available' WHERE id = ?", [reservation.asset_id]);

    // Get updated reservation with details
    const [updatedReservation] = await pool.query(
      `SELECT 
        r.*,
        a.name as asset_name,
        a.location as asset_location,
        a.category as asset_category,
        u.firstName,
        u.lastName,
        u.email
      FROM reservations r
      JOIN assets a ON r.asset_id = a.id
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?`,
      [id]
    );

    res.json({ 
      message: "Reservation completed successfully",
      reservation: updatedReservation[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error completing reservation" });
  }
};

// Cancel reservation (User can cancel their own, Admin can cancel any)
const cancelReservation = async (req, res) => {
  const { id } = req.params;
  
  try {
    console.log(`🔍 Cancelling reservation ID: ${id}`);
    console.log(`📨 Request method: ${req.method}`);
    console.log(`📨 Request body:`, req.body);
    console.log(`📨 Request params:`, req.params);
    console.log(`👤 User:`, req.user);
    
    const [rows] = await pool.query("SELECT * FROM reservations WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Reservation not found" });

    const reservation = rows[0];
    
    // Check if user can cancel this reservation
    if (req.user.role !== 'admin' && reservation.user_id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to cancel this reservation" });
    }

    // Only allow cancellation of pending or approved reservations
    if (!['pending', 'approved'].includes(reservation.status)) {
      return res.status(400).json({ message: "Only pending or approved reservations can be cancelled" });
    }

    await pool.query("UPDATE reservations SET status = 'cancelled' WHERE id = ?", [id]);

    // Update asset status to available if it was approved
    if (reservation.status === 'approved') {
      await pool.query("UPDATE assets SET status = 'available' WHERE id = ?", [reservation.asset_id]);
    }

    // Get updated reservation with details
    const [updatedReservation] = await pool.query(
      `SELECT 
        r.*,
        a.name as asset_name,
        a.location as asset_location,
        a.category as asset_category,
        u.firstName,
        u.lastName,
        u.email
      FROM reservations r
      JOIN assets a ON r.asset_id = a.id
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?`,
      [id]
    );

    res.json({ 
      message: "Reservation cancelled successfully",
      reservation: updatedReservation[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error cancelling reservation" });
  }
};

// Automatic status update function (runs periodically)
const updateExpiredReservations = async () => {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    
    // Find approved reservations that have passed their end date
    const [expiredReservations] = await pool.query(
      "SELECT * FROM reservations WHERE status = 'approved' AND end_time < ?",
      [today]
    );

    for (const reservation of expiredReservations) {
      // Update reservation status to completed
      await pool.query("UPDATE reservations SET status = 'completed' WHERE id = ?", [reservation.id]);
      
      // Update asset status to available
      await pool.query("UPDATE assets SET status = 'available' WHERE id = ?", [reservation.asset_id]);
      
      console.log(`✅ Auto-completed reservation ${reservation.id} and made asset ${reservation.asset_id} available`);
    }

    if (expiredReservations.length > 0) {
      console.log(`🔄 Auto-updated ${expiredReservations.length} expired reservations`);
    }
  } catch (err) {
    console.error('Error updating expired reservations:', err);
  }
};

// Manual trigger for testing (Admin only)
const triggerStatusUpdate = async (req, res) => {
  try {
    await updateExpiredReservations();
    res.json({ message: "Status update completed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating statuses" });
  }
};

module.exports = { 
  getReservations, 
  getReservationById,
  createReservation, 
  updateReservation, 
  deleteReservation,
  approveReservation,
  rejectReservation,
  completeReservation,
  cancelReservation,
  updateExpiredReservations,
  triggerStatusUpdate
};