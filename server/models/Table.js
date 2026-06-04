const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  // Kis restaurant ka hai?
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  
  // Table number (e.g., "T1", "Table 5")
  tableNumber: {
    type: String,
    required: true,
    trim: true
  },
  
  // Kitne log baith sakte hain?
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  
  // Table ka status
  status: {
    type: String,
    enum: ['empty', 'occupied', 'reserved', 'cleaning'],
    default: 'empty'
  },
  
  // QR Code unique identifier (auto-generate hoga)
  qrCode: {
    type: String,
    unique: true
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

// QR Code auto-generate karne ka middleware
tableSchema.pre('save', function() {
  if (!this.qrCode) {
    // Unique QR code: restaurantId + tableNumber + random
    this.qrCode = `${this.restaurant.toString().slice(-6)}-${this.tableNumber}-${Date.now().toString().slice(-4)}`;
  }
});

module.exports = mongoose.model('Table', tableSchema);