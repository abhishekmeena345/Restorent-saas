const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const {
  createTable,
  getTables,
  updateTableStatus,
  deleteTable
} = require('../controllers/tableController');

// ==========================================
// 📌 TABLE ROUTES (Protected)
// ==========================================
router.post('/', protect, createTable);
router.get('/', protect, getTables);
router.put('/:id/status', protect, updateTableStatus);
router.delete('/:id', protect, deleteTable);

module.exports = router;