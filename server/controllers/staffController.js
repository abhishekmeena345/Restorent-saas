const User = require('../models/User');
const StaffShift = require('../models/StaffShift');
const Order = require('../models/Order');

// ==========================================
// 📌 ADD NEW STAFF MEMBER
// ==========================================
exports.addStaff = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    
    // Check if email already exists
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }
    
    // Validate role based on who is adding
    const userRole = req.user.role;
    const validRoles = {
      'owner': ['manager', 'chef', 'waiter'],
      'manager': ['chef', 'waiter']
    };
    
    if (!validRoles[userRole]?.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `You cannot add ${role} role`
      });
    }
    
    // Create staff user
    const staff = await User.create({
      name,
      email,
      password,
      role,
      phone,
      restaurant: req.user.restaurant
    });
    
    res.status(201).json({
      success: true,
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        phone: staff.phone
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET ALL STAFF (Hierarchy Filter)
// ==========================================
exports.getStaff = async (req, res) => {
  try {
    const userRole = req.user.role;
    let query = {
      restaurant: req.user.restaurant,
      isActive: true,
      _id: { $ne: req.user._id }
    };

    // Owner ko sab dikhega (Manager, Chef, Waiter)
    if (userRole === 'owner') {
      query.role = { $in: ['manager', 'chef', 'waiter'] };
    }
    // Manager ko sirf Chef aur Waiter dikhega
    else if (userRole === 'manager') {
      query.role = { $in: ['chef', 'waiter'] };
    }
    // Chef/Waiter ko kuch nahi dikhega
    else {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view staff'
      });
    }

    const staff = await User.find(query).select('-password');
    
    res.status(200).json({
      success: true,
      staff,
      count: staff.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 CREATE SHIFT
// ==========================================
exports.createShift = async (req, res) => {
  try {
    const { staffId, date, startTime, endTime, role, notes } = req.body;
    
    // Check if staff exists and belongs to this restaurant
    const staff = await User.findOne({
      _id: staffId,
      restaurant: req.user.restaurant,
      isActive: true
    });
    
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }
    
    // Hierarchy check: Manager cannot schedule Manager shifts
    if (req.user.role === 'manager' && staff.role === 'manager') {
      return res.status(403).json({
        success: false,
        message: 'You cannot manage manager shifts'
      });
    }
    
    // Create shift
    const shift = await StaffShift.create({
      restaurant: req.user.restaurant,
      staff: staffId,
      date: new Date(date),
      startTime,
      endTime,
      role,
      notes
    });
    
    await shift.populate('staff', 'name email role');
    
    res.status(201).json({
      success: true,
      shift
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET ALL SHIFTS
// ==========================================
exports.getShifts = async (req, res) => {
  try {
    const { date } = req.query;
    
    let query = {
      restaurant: req.user.restaurant
    };
    
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      query.date = {
        $gte: startOfDay,
        $lte: endOfDay
      };
    }
    
    const shifts = await StaffShift.find(query)
      .populate('staff', 'name email role')
      .sort({ date: 1, startTime: 1 });
    
    res.status(200).json({
      success: true,
      shifts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 UPDATE SHIFT STATUS
// ==========================================
exports.updateShiftStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const shift = await StaffShift.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.user.restaurant },
      { status },
      { new: true }
    ).populate('staff', 'name email role');
    
    if (!shift) {
      return res.status(404).json({
        success: false,
        message: 'Shift not found'
      });
    }
    
    res.status(200).json({
      success: true,
      shift
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET STAFF PERFORMANCE
// ==========================================
exports.getStaffPerformance = async (req, res) => {
  try {
    const { staffId } = req.params;
    
    // Check if staff belongs to this restaurant
    const staff = await User.findOne({
      _id: staffId,
      restaurant: req.user.restaurant,
      isActive: true
    });
    
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }
    
    // Hierarchy check
    if (req.user.role === 'manager' && staff.role === 'manager') {
      return res.status(403).json({
        success: false,
        message: 'You cannot view manager performance'
      });
    }
    
    // Get orders handled
    const ordersHandled = await Order.countDocuments({
      restaurant: req.user.restaurant,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });
    
    // Get shifts completed
    const shiftsCompleted = await StaffShift.countDocuments({
      staff: staffId,
      status: 'completed'
    });
    
    // Get shifts scheduled
    const shiftsScheduled = await StaffShift.countDocuments({
      staff: staffId,
      status: 'scheduled',
      date: { $gte: new Date() }
    });
    
    res.status(200).json({
      success: true,
      performance: {
        staff: {
          id: staff._id,
          name: staff.name,
          role: staff.role
        },
        ordersHandled,
        shiftsCompleted,
        shiftsScheduled,
        efficiency: shiftsCompleted > 0 
          ? Math.round((shiftsCompleted / (shiftsCompleted + shiftsScheduled)) * 100) 
          : 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 DELETE STAFF (Soft Delete)
// ==========================================
exports.deleteStaff = async (req, res) => {
  try {
    const staffToDelete = await User.findOne({
      _id: req.params.id,
      restaurant: req.user.restaurant
    });
    
    if (!staffToDelete) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }
    
    // Hierarchy check
    if (req.user.role === 'manager' && staffToDelete.role === 'manager') {
      return res.status(403).json({
        success: false,
        message: 'You cannot delete manager accounts'
      });
    }
    
    const staff = await User.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.user.restaurant },
      { isActive: false },
      { new: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Staff member removed'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};