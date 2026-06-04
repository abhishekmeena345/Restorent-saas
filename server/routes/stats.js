const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const { getStats } = require('../controllers/statsController');

// ==========================================
// 📌 STATS ROUTE (Protected)
// ==========================================
router.get('/', protect, getStats);

module.exports = router;