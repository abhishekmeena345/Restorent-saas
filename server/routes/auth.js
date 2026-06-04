const express = require('express');
const router = express.Router();

// Controller functions ko import karo
const { register, login, getMe } = require('../controllers/authController');

// Middleware ko import karo
const { protect } = require('../middleware/auth');

// ==========================================
// 📌 PUBLIC ROUTES (Token nahi chahiye)
// ==========================================

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/login
router.post('/login', login);

// ==========================================
// 📌 PROTECTED ROUTES (Token chahiye)
// ==========================================

// GET /api/auth/me
// protect middleware pehle check karega: "Token valid hai?"
// Phir getMe chalega
router.get('/me', protect, getMe);

module.exports = router;