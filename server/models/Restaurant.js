// mongoose ko import karo
const mongoose = require('mongoose');

// Restaurant ka blueprint (schema) banao
const restaurantSchema = new mongoose.Schema({
  // Restaurant ka naam
  name: {
    type: String,
    required: true,  // Khali nahi chhod sakte
    trim: true     // Aage-piche space hata do
  },
  
  // Unique subdomain (jaise: sharmaji.dinesync.app)
  subdomain: {
    type: String,
    required: true,
    unique: true,   // Do restaurant same subdomain nahi le sakte
    lowercase: true // Capital letter nahi chalega
  },
  
  // Owner ka reference (kon owner hai)
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',    // 'User' collection se link hai
    required: true
  },
  
  // Address
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  
  // Phone number
  phone: {
    type: String,
    required: true
  },
  
  // Active hai ya nahi
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Kab create hua
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Model export karo
module.exports = mongoose.model('Restaurant', restaurantSchema);