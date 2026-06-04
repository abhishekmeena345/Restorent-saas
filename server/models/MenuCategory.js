const mongoose = require('mongoose');

const menuCategorySchema = new mongoose.Schema({
  // Kis restaurant ka hai?
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  
  // Category ka naam (e.g., "Starters", "Main Course", "Desserts")
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // Order: Kitne number pe dikhega menu mein
  order: {
    type: Number,
    default: 0
  },
  
  // Active hai ya nahi
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MenuCategory', menuCategorySchema);