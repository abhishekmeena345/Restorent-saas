const MenuCategory = require('../models/MenuCategory');
const MenuItem = require('../models/MenuItem');

// ==========================================
// 📌 CATEGORY APIs
// ==========================================

// Create Category
exports.createCategory = async (req, res) => {
  try {
    const { name, order } = req.body;
    
    const category = await MenuCategory.create({
      restaurant: req.user.restaurant,
      name,
      order: order || 0
    });
    
    res.status(201).json({
      success: true,
      category
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await MenuCategory.find({
      restaurant: req.user.restaurant,
      isActive: true
    }).sort({ order: 1 });
    
    res.status(200).json({
      success: true,
      categories
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 MENU ITEM APIs
// ==========================================

// Create Menu Item
exports.createMenuItem = async (req, res) => {
  try {
    const { category, name, description, price, image, type, ingredients } = req.body;
    
    const menuItem = await MenuItem.create({
      restaurant: req.user.restaurant,
      category,
      name,
      description,
      price,
      image: image || '',
      type: type || 'veg',
      ingredients: ingredients || []
    });
    
    res.status(201).json({
      success: true,
      menuItem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Menu Items
exports.getMenuItems = async (req, res) => {
  try {
    const menuItems = await MenuItem.find({
      restaurant: req.user.restaurant,
      isAvailable: true
    }).populate('category', 'name');
    
    res.status(200).json({
      success: true,
      menuItems
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Single Menu Item
exports.getMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findOne({
      _id: req.params.id,
      restaurant: req.user.restaurant
    }).populate('category', 'name');
    
    if (!menuItem) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }
    
    res.status(200).json({
      success: true,
      menuItem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Menu Item
exports.updateMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.user.restaurant },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!menuItem) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }
    
    res.status(200).json({
      success: true,
      menuItem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Menu Item (Soft Delete)
exports.deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.user.restaurant },
      { isAvailable: false },
      { new: true }
    );
    
    if (!menuItem) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }
    
    res.status(200).json({
      success: true,
      message: 'Menu item deleted'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};