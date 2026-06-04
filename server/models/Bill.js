const mongoose = require('mongoose');

const splitItemSchema = new mongoose.Schema({
  customerName: {
    type: String,
    default: 'Customer'
  },
  items: [{
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem'
    },
    name: String,
    price: Number,
    quantity: Number,
    amount: Number
  }],
  amount: {
    type: Number,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'none'],
    default: 'none'
  },
  paidAt: {
    type: Date
  }
});

const billSchema = new mongoose.Schema({
  // Kis restaurant ka bill?
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },

  // Kis order ka bill?
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    unique: true
  },

  // Kis table ka bill?
  table: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Table',
    required: true
  },

  // Table number (snapshot)
  tableNumber: {
    type: String,
    required: true
  },

  // Bill items (order items ka copy)
  items: [{
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem'
    },
    name: String,
    price: Number,
    quantity: Number,
    amount: Number
  }],

  // Subtotal (items ka total)
  subtotal: {
    type: Number,
    required: true
  },

  // GST (5% default)
  gstRate: {
    type: Number,
    default: 5
  },

  gstAmount: {
    type: Number,
    default: 0
  },

  // Discount
  discountAmount: {
    type: Number,
    default: 0
  },

  discountReason: {
    type: String,
    default: ''
  },

  // Final total
  totalAmount: {
    type: Number,
    required: true
  },

  // Split bill details
  isSplit: {
    type: Boolean,
    default: false
  },

  splitType: {
    type: String,
    enum: ['equal', 'custom', 'items'],
    default: 'equal'
  },

  splitDetails: [splitItemSchema],

  // Payment details
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid'],
    default: 'pending'
  },

  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'mixed', 'none'],
    default: 'none'
  },

  // Multiple payments (for split/mixed)
  payments: [{
    method: {
      type: String,
      enum: ['cash', 'card', 'upi']
    },
    amount: Number,
    transactionId: String,
    paidAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Amount paid so far
  amountPaid: {
    type: Number,
    default: 0
  },

  // Amount remaining
  amountRemaining: {
    type: Number,
    default: 0
  },

  // Bill number (unique)
  billNumber: {
    type: String,
    unique: true
  },

  // Receipt sent?
  receiptSent: {
    type: Boolean,
    default: false
  },

  receiptEmail: {
    type: String,
    default: ''
  },

  receiptPhone: {
    type: String,
    default: ''
  },

  // Who created the bill?
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // Bill status
  status: {
    type: String,
    enum: ['active', 'settled', 'cancelled'],
    default: 'active'
  },

  settledAt: {
    type: Date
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

// Bill Number auto-generate
billSchema.pre('save', function() {
  if (!this.billNumber) {
    const date = new Date();
    const dateStr = `${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${date.getDate().toString().padStart(2,'0')}`;
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.billNumber = `BILL-${dateStr}-${random}`;
  }
  this.updatedAt = Date.now();
});

module.exports = mongoose.model('Bill', billSchema);