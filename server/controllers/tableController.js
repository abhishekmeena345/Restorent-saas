const Table = require('../models/Table');

// ==========================================
// 📌 CREATE TABLE
// ==========================================
exports.createTable = async (req, res) => {
  try {
    const { tableNumber, capacity } = req.body;
    
    // Check: Same table number already exists?
    const exists = await Table.findOne({
      restaurant: req.user.restaurant,
      tableNumber,
      isActive: true
    });
    
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Table number already exists'
      });
    }
    
    const table = await Table.create({
      restaurant: req.user.restaurant,
      tableNumber,
      capacity
      // qrCode auto-generate hoga (model mein pre-save middleware hai)
    });
    
    res.status(201).json({
      success: true,
      table
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET ALL TABLES
// ==========================================
exports.getTables = async (req, res) => {
  try {
    const tables = await Table.find({
      restaurant: req.user.restaurant,
      isActive: true
    }).sort({ tableNumber: 1 });
    
    res.status(200).json({
      success: true,
      tables
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 UPDATE TABLE STATUS
// ==========================================
exports.updateTableStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const table = await Table.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.user.restaurant },
      { status },
      { new: true }
    );
    
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }
    
    res.status(200).json({
      success: true,
      table
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 DELETE TABLE (Soft Delete)
// ==========================================
exports.deleteTable = async (req, res) => {
  try {
    const table = await Table.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.user.restaurant },
      { isActive: false },
      { new: true }
    );
    
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Table deleted'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};