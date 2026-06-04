const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const {
  placeOrder,
  getOrders,
  getOrder,
  updateStatus,
  getOrdersByStatus
} = require('../controllers/orderController');

// ==========================================
// 📌 ORDER ROUTES (Protected)
// ==========================================

// Place new order
router.post('/', protect, placeOrder);

// Get all orders
router.get('/', protect, getOrders);

// Get orders by status (for Kitchen Display)
router.get('/status/:status', protect, getOrdersByStatus);

// Get single order
router.get('/:id', protect, getOrder);

// Update order status
router.put('/:id/status', protect, updateStatus);

module.exports = router;