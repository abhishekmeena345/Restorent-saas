const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 🔐 Token Verify
const protect = async (req, res, next) => {
  try {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Not authorized, no token' 
      });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    next();
    
  } catch (error) {
    res.status(401).json({ 
      success: false, 
      message: 'Not authorized, token failed' 
    });
  }
};

// 🚫 Role Check
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Role ${req.user.role} is not authorized` 
      });
    }
    next();
  };
};

// 🏢 Hierarchy Check (Owner > Manager > Chef > Waiter)
const checkHierarchy = (targetRole) => {
  return (req, res, next) => {
    const hierarchy = {
      'owner': 4,
      'manager': 3,
      'chef': 2,
      'waiter': 1
    };
    
    const userLevel = hierarchy[req.user.role] || 0;
    const targetLevel = hierarchy[targetRole] || 0;
    
    // User can only manage roles BELOW them
    if (userLevel <= targetLevel) {
      return res.status(403).json({
        success: false,
        message: `You cannot manage ${targetRole} accounts`
      });
    }
    
    next();
  };
};

module.exports = { protect, authorize, checkHierarchy };