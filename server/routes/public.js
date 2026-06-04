const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');

const { getMenuByTable, placeOrder } = require('../controllers/publicController');

// ==========================================
// 📌 PUBLIC ROUTES (No Auth Required)
// ==========================================

// Get menu by table QR code
router.get('/menu/:qrCode', getMenuByTable);

// Place order via QR code
router.post('/orders', placeOrder);

// ==========================================
// 📌 PUBLIC BILL ROUTES (For Customer View)
// ==========================================

// Get bill by table (for customer QR)
router.get('/bills/table/:tableId', async (req, res) => {
  try {
    const bill = await Bill.findOne({
      table: req.params.tableId,
      status: 'active'
    })
    .populate('order', 'kotNumber')
    .populate('table', 'tableNumber')
    .sort({ createdAt: -1 });

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'No active bill found for this table'
      });
    }

    res.status(200).json({
      success: true,
      bill
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get bill by order ID (for customer)
router.get('/bills/order/:orderId', async (req, res) => {
  try {
    const bill = await Bill.findOne({
      order: req.params.orderId,
      status: 'active'
    })
    .populate('order', 'kotNumber')
    .populate('table', 'tableNumber');

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'No bill found for this order'
      });
    }

    res.status(200).json({
      success: true,
      bill
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;