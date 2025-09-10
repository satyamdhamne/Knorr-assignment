const pool = require("../config/db");

// Get all assets
const getAssets = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM assets");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching assets" });
  }
};

// Get single asset by ID
const getAssetById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query("SELECT * FROM assets WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Asset not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching asset" });
  }
};

// Add new asset (Admin only)
const addAsset = async (req, res) => {
  const { name, description, category, location, serialNumber, purchaseDate, model, manufacturer, condition, ip_address } = req.body;
  try {
    // Format purchaseDate to YYYY-MM-DD format
    const formattedPurchaseDate = purchaseDate ? new Date(purchaseDate).toISOString().split('T')[0] : null;
    
    const [result] = await pool.query(
      "INSERT INTO assets (name, description, category, location, serialNumber, purchaseDate, model, manufacturer, asset_condition, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [name, description, category, location, serialNumber, formattedPurchaseDate, model, manufacturer, condition, ip_address]
    );
    
    // Get the created asset
    const [newAsset] = await pool.query("SELECT * FROM assets WHERE id = ?", [result.insertId]);
    
    res.status(201).json({ 
      message: "Asset added successfully", 
      asset: newAsset[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error adding asset" });
  }
};

// Update asset (Admin only)
const updateAsset = async (req, res) => {
  const { id } = req.params;
  const { name, description, category, location, serialNumber, purchaseDate, model, manufacturer, condition, ip_address } = req.body;
  try {
    // Format purchaseDate to YYYY-MM-DD format
    const formattedPurchaseDate = purchaseDate ? new Date(purchaseDate).toISOString().split('T')[0] : null;
    
    const [result] = await pool.query(
      "UPDATE assets SET name = ?, description = ?, category = ?, location = ?, serialNumber = ?, purchaseDate = ?, model = ?, manufacturer = ?, asset_condition = ?, ip_address = ? WHERE id = ?",
      [name, description, category, location, serialNumber, formattedPurchaseDate, model, manufacturer, condition, ip_address, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "Asset not found" });
    
    // Get the updated asset
    const [updatedAsset] = await pool.query("SELECT * FROM assets WHERE id = ?", [id]);
    
    res.json({ 
      message: "Asset updated successfully",
      asset: updatedAsset[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating asset" });
  }
};

// Delete asset (Admin only)
const deleteAsset = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query("DELETE FROM assets WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Asset not found" });
    res.json({ message: "Asset deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting asset" });
  }
};

module.exports = { getAssets, getAssetById, addAsset, updateAsset, deleteAsset };
