const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false
  },
  
  role: {
    type: String,
    enum: ['owner', 'manager', 'chef', 'waiter', 'customer'],
    default: 'customer'
  },
  
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant'
  },
  
  phone: {
    type: String,
    default: ''
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// ==========================================
// 🔐 PASSWORD HASHING (Fixed for Mongoose 8.x)
// ==========================================
// Naye Mongoose mein async middleware mein 'next' mat use karo
// Bas return karo, Mongoose khud handle kar lega
userSchema.pre('save', async function() {
  // Agar password modify nahi hua, toh kuch mat karo
  if (!this.isModified('password')) return;
  
  // Password ko hash karo (10 rounds)
  this.password = await bcrypt.hash(this.password, 10);
});

// ==========================================
// 🔓 PASSWORD COMPARE METHOD
// ==========================================
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);