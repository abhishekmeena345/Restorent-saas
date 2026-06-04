const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: true
  },
  name: String,        // Snapshot (menu change ho toh order mein same rahe)
  price: Number,       // Snapshot
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  specialInstructions: {
    type: String,
    default: ''
  }
});

const orderSchema = new mongoose.Schema({
  // Kis restaurant ka order?
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  
  // Kis table ka order?
  table: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Table',
    required: true
  },
  
  // Order items
  items: [orderItemSchema],
  
  // Total amount
  totalAmount: {
    type: Number,
    required: true
  },
  
  // Order status
  status: {
    type: String,
    enum: ['pending', 'preparing', 'ready', 'served', 'paid', 'cancelled'],
    default: 'pending'
  },
  
  // Payment status
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  
  // KOT (Kitchen Order Ticket) number
  kotNumber: {
    type: String,
    unique: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// KOT auto-generate
orderSchema.pre('save', function() {
  if (!this.kotNumber) {
    this.kotNumber = `KOT-${Date.now().toString().slice(-8)}`;
  }
  this.updatedAt = Date.now();
});

module.exports = mongoose.model('Order', orderSchema);