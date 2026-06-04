const mongoose = require('mongoose');

const staffShiftSchema = new mongoose.Schema({
  // Kis restaurant ka?
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  
  // Kis staff ka?
  staff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Shift date
  date: {
    type: Date,
    required: true
  },
  
  // Start time
  startTime: {
    type: String,
    required: true  // "09:00" format
  },
  
  // End time
  endTime: {
    type: String,
    required: true  // "17:00" format
  },
  
  // Role for this shift
  role: {
    type: String,
    enum: ['host', 'server', 'chef', 'manager'],
    required: true
  },
  
  // Shift status
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled', 'no-show'],
    default: 'scheduled'
  },
  
  // Notes
  notes: {
    type: String,
    default: ''
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('StaffShift', staffShiftSchema);