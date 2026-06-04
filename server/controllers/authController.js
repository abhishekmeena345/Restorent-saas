const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const jwt = require('jsonwebtoken');

// ==========================================
// 🔑 JWT TOKEN BANANE KA FUNCTION
// ==========================================
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d'  // 7 din baad expire
  });
};

// ==========================================
// 📝 REGISTER (Owner Signup)
// ==========================================
exports.register = async (req, res) => {
  try {
    const { name, email, password, restaurantName, subdomain, phone } = req.body;
    
    // Step 1: Check karo - Email already exists?
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email already registered' 
      });
    }
    
    // Step 2: Check karo - Subdomain already taken?
    const subExists = await Restaurant.findOne({ subdomain });
    if (subExists) {
      return res.status(400).json({ 
        success: false, 
        message: 'Subdomain already taken' 
      });
    }
    
    // Step 3: Pehle User (Owner) create karo
    const user = await User.create({
      name,
      email,
      password,
      role: 'owner',
      phone
    });
    
    // Step 4: Phir Restaurant create karo
    const restaurant = await Restaurant.create({
      name: restaurantName,
      subdomain,
      owner: user._id,
      phone
    });
    
    // Step 5: User ko restaurant se link karo
    user.restaurant = restaurant._id;
    await user.save();
    
    // Step 6: Token banao
    const token = generateToken(user._id);
    
    // Step 7: Response bhejo
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        restaurant: {
          id: restaurant._id,
          name: restaurant.name,
          subdomain: restaurant.subdomain
        }
      }
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// ==========================================
// 🔓 LOGIN
// ==========================================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Email aur password aaya hai?
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide email and password' 
      });
    }
    
    // User lao (password bhi lao kyunki select: false hai)
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    // Password match karo
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    // Token banao
    const token = generateToken(user._id);
    
    // Restaurant details bhi lao
    const restaurant = await Restaurant.findById(user.restaurant);
    
    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        restaurant: restaurant ? {
          id: restaurant._id,
          name: restaurant.name,
          subdomain: restaurant.subdomain
        } : null
      }
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// ==========================================
// 👤 GET ME (Logged in user ka profile)
// ==========================================
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('restaurant');
    
    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};