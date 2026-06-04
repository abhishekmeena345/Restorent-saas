const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  // Kis restaurant ka hai?
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  
  // Kis category ka hai?
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuCategory',
    required: true
  },
  
  // Dish ka naam
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // Description
  description: {
    type: String,
    default: ''
  },
  
  // Price (₹ mein)
  price: {
    type: Number,
    required: true,
    min: 0
  },
  
  // Image URL (Cloudinary se aayega)
  image: {
    type: String,
    default: ''
  },
  
  // Veg ya Non-veg
  type: {
    type: String,
    enum: ['veg', 'non-veg'],
    default: 'veg'
  },
  
  // Available hai ya nahi?
  isAvailable: {
    type: Boolean,
    default: true
  },
  
  // Ingredients (baad mein inventory link ke liye)
  ingredients: [{
    name: String,
    quantity: Number,  // Kitna lagta hai (e.g., 200g)
    unit: String       // g, kg, ml, piece
  }],
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MenuItem', menuItemSchema);