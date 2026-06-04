const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const {
  createCategory,
  getCategories,
  createMenuItem,
  getMenuItems,
  getMenuItem,
  updateMenuItem,
  deleteMenuItem
} = require('../controllers/menuController');

// ==========================================
// 📌 CATEGORY ROUTES (Protected)
// ==========================================
router.post('/categories', protect, createCategory);
router.get('/categories', protect, getCategories);

// ==========================================
// 📌 MENU ITEM ROUTES (Protected)
// ==========================================
router.post('/items', protect, createMenuItem);
router.get('/items', protect, getMenuItems);
router.get('/items/:id', protect, getMenuItem);
router.put('/items/:id', protect, updateMenuItem);
router.delete('/items/:id', protect, deleteMenuItem);

module.exports = router;