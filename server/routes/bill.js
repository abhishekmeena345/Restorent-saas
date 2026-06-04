const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const {
  generateBill,
  getBills,
  getBill,
  getBillByOrder,
  splitBill,
  processPayment,
  addDiscount,
  getReceipt,
  getActiveBills,
  cancelBill
} = require('../controllers/billController');

// ==========================================
// 📌 BILL ROUTES (Protected)
// ==========================================

// Generate bill from order
router.post('/generate/:orderId', protect, generateBill);

// Get all bills
router.get('/', protect, getBills);

// Get active bills
router.get('/active', protect, getActiveBills);

// Get single bill
router.get('/:id', protect, getBill);

// Get bill by order ID
router.get('/order/:orderId', protect, getBillByOrder);

// Split bill
router.post('/:id/split', protect, splitBill);

// Process payment
router.post('/:id/pay', protect, processPayment);

// Add discount
router.put('/:id/discount', protect, addDiscount);

// Get receipt
router.get('/:id/receipt', protect, getReceipt);

// Cancel bill
router.put('/:id/cancel', protect, cancelBill);

module.exports = router;