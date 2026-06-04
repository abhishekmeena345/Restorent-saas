const express = require('express');
const router = express.Router();

const { protect, authorize, checkHierarchy } = require('../middleware/auth');
const {
  addStaff,
  getStaff,
  createShift,
  getShifts,
  updateShiftStatus,
  getStaffPerformance,
  deleteStaff
} = require('../controllers/staffController');

// ==========================================
// 📌 STAFF ROUTES (Strict Hierarchy)
// ==========================================

// OWNER: Add Manager
router.post('/managers', protect, authorize('owner'), checkHierarchy('manager'), addStaff);

// OWNER + MANAGER: Add Chef/Waiter
// Owner (4) > Manager (3) > Chef (2) > Waiter (1)
router.post('/', protect, authorize('owner', 'manager'), addStaff);

// Get all staff (hierarchy filter in controller)
router.get('/', protect, authorize('owner', 'manager'), getStaff);

// OWNER: Delete Manager
router.delete('/managers/:id', protect, authorize('owner'), checkHierarchy('manager'), deleteStaff);

// OWNER + MANAGER: Delete Chef/Waiter
router.delete('/:id', protect, authorize('owner', 'manager'), checkHierarchy('waiter'), deleteStaff);

// Shifts (Owner + Manager)
router.post('/shifts', protect, authorize('owner', 'manager'), createShift);
router.get('/shifts', protect, authorize('owner', 'manager'), getShifts);
router.put('/shifts/:id/status', protect, authorize('owner', 'manager'), updateShiftStatus);

// Performance (Owner + Manager)
router.get('/performance/:staffId', protect, authorize('owner', 'manager'), getStaffPerformance);

module.exports = router;