const Bill = require('../models/Bill');
const Order = require('../models/Order');
const Table = require('../models/Table');

// ==========================================
// 📌 AUTO GENERATE BILL FROM ORDER
// ==========================================
exports.generateBill = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Order find karo
    const order = await Order.findOne({
      _id: orderId,
      restaurant: req.user.restaurant
    }).populate('table', 'tableNumber');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if bill already exists
    const existingBill = await Bill.findOne({ order: orderId });
    if (existingBill) {
      return res.status(400).json({
        success: false,
        message: 'Bill already generated for this order',
        bill: existingBill
      });
    }

    // Order must be served to generate bill
    if (order.status !== 'served') {
      return res.status(400).json({
        success: false,
        message: `Order must be served before billing. Current status: ${order.status}`
      });
    }

    // Calculate amounts
    const subtotal = order.totalAmount;
    const gstRate = 5;
    const gstAmount = (subtotal * gstRate) / 100;
    const totalAmount = subtotal + gstAmount;

    // Bill items prepare karo
    const billItems = order.items.map(item => ({
      menuItem: item.menuItem,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      amount: item.price * item.quantity
    }));

    // Bill create karo
    const bill = await Bill.create({
      restaurant: req.user.restaurant,
      order: orderId,
      table: order.table._id,
      tableNumber: order.table.tableNumber,
      items: billItems,
      subtotal,
      gstRate,
      gstAmount,
      totalAmount,
      amountRemaining: totalAmount,
      createdBy: req.user._id
    });

    // Order mein bill reference update karo
    order.paymentStatus = 'pending';
    await order.save();

    // Socket notification
    const io = req.app.get('io');
    if (io) {
      io.to(`restaurant-${req.user.restaurant}`).emit('new-bill', {
        billId: bill._id,
        billNumber: bill.billNumber,
        tableNumber: bill.tableNumber,
        totalAmount: bill.totalAmount
      });
    }

    res.status(201).json({
      success: true,
      message: 'Bill generated successfully',
      bill
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET ALL BILLS
// ==========================================
exports.getBills = async (req, res) => {
  try {
    const { status } = req.query;
    
    const query = { restaurant: req.user.restaurant };
    if (status) query.status = status;

    const bills = await Bill.find(query)
      .populate('order', 'kotNumber status')
      .populate('table', 'tableNumber')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bills.length,
      bills
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET SINGLE BILL
// ==========================================
exports.getBill = async (req, res) => {
  try {
    const bill = await Bill.findOne({
      _id: req.params.id,
      restaurant: req.user.restaurant
    })
    .populate('order', 'kotNumber items status')
    .populate('table', 'tableNumber')
    .populate('createdBy', 'name');

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    res.status(200).json({
      success: true,
      bill
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET BILL BY ORDER ID
// ==========================================
exports.getBillByOrder = async (req, res) => {
  try {
    const bill = await Bill.findOne({
      order: req.params.orderId,
      restaurant: req.user.restaurant
    })
    .populate('order', 'kotNumber items status')
    .populate('table', 'tableNumber');

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found for this order'
      });
    }

    res.status(200).json({
      success: true,
      bill
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 SPLIT BILL
// ==========================================
exports.splitBill = async (req, res) => {
  try {
    const { id } = req.params;
    const { splitType, splitDetails } = req.body;

    const bill = await Bill.findOne({
      _id: id,
      restaurant: req.user.restaurant,
      status: 'active'
    });

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found or already settled'
      });
    }

    if (bill.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Bill is already fully paid'
      });
    }

    let calculatedSplits = [];

    if (splitType === 'equal') {
      // Equal split: total / number of people
      const numPeople = splitDetails.numberOfPeople || 2;
      const perPersonAmount = Math.round((bill.totalAmount / numPeople) * 100) / 100;

      for (let i = 0; i < numPeople; i++) {
        calculatedSplits.push({
          customerName: `Person ${i + 1}`,
          items: bill.items.map(item => ({
            menuItem: item.menuItem,
            name: item.name,
            price: item.price,
            quantity: Math.round((item.quantity / numPeople) * 100) / 100,
            amount: Math.round((item.amount / numPeople) * 100) / 100
          })),
          amount: perPersonAmount,
          paymentStatus: 'pending',
          paymentMethod: 'none'
        });
      }
    } else if (splitType === 'custom') {
      // Custom amount split
      let totalSplitAmount = 0;
      calculatedSplits = splitDetails.splits.map((split, index) => {
        totalSplitAmount += split.amount;
        return {
          customerName: split.customerName || `Person ${index + 1}`,
          items: [],
          amount: split.amount,
          paymentStatus: 'pending',
          paymentMethod: 'none'
        };
      });

      // Validate total
      if (Math.abs(totalSplitAmount - bill.totalAmount) > 1) {
        return res.status(400).json({
          success: false,
          message: `Split total (${totalSplitAmount}) must equal bill total (${bill.totalAmount})`
        });
      }
    } else if (splitType === 'items') {
      // Split by items
      calculatedSplits = splitDetails.splits.map((split, index) => {
        const splitItems = split.items.map(item => ({
          menuItem: item.menuItem,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          amount: item.price * item.quantity
        }));
        
        const amount = splitItems.reduce((sum, item) => sum + item.amount, 0);
        
        return {
          customerName: split.customerName || `Person ${index + 1}`,
          items: splitItems,
          amount,
          paymentStatus: 'pending',
          paymentMethod: 'none'
        };
      });
    }

    // Update bill
    bill.isSplit = true;
    bill.splitType = splitType;
    bill.splitDetails = calculatedSplits;

    await bill.save();

    res.status(200).json({
      success: true,
      message: 'Bill split successfully',
      bill
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 PROCESS PAYMENT
// ==========================================
// ==========================================
// 📌 PROCESS PAYMENT (FIXED)
// ==========================================
exports.processPayment = async (req, res) => {
    try {
      const { id } = req.params;
      const { 
        paymentMethod, 
        amount, 
        transactionId, 
        splitIndex, 
        receiptEmail, 
        receiptPhone 
      } = req.body;
  
      const bill = await Bill.findOne({
        _id: id,
        restaurant: req.user.restaurant,
        status: 'active'
      });
  
      if (!bill) {
        return res.status(404).json({
          success: false,
          message: 'Bill not found or already settled'
        });
      }
  
      // Validation
      if (!amount || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Valid payment amount required'
        });
      }
  
      if (amount > bill.amountRemaining) {
        return res.status(400).json({
          success: false,
          message: `Payment amount exceeds remaining balance. Remaining: ₹${bill.amountRemaining}`
        });
      }
  
      // Record payment
      const payment = {
        method: paymentMethod,
        amount: amount,
        transactionId: transactionId || `${paymentMethod.toUpperCase()}-${Date.now()}`,
        paidAt: new Date()
      };
  
      bill.payments.push(payment);
      bill.amountPaid += amount;
      bill.amountRemaining = bill.totalAmount - bill.amountPaid;
      if (bill.amountRemaining < 0) bill.amountRemaining = 0;
  
      // ⬇️ FIX: paymentMethod HAMESHA update karo
      if (bill.isSplit) {
        bill.paymentMethod = 'mixed';
      } else {
        bill.paymentMethod = paymentMethod;
      }
  
      // Update receipt info if provided
      if (receiptEmail) bill.receiptEmail = receiptEmail;
      if (receiptPhone) bill.receiptPhone = receiptPhone;
  
      // Handle split payment
      if (bill.isSplit && splitIndex !== undefined) {
        if (bill.splitDetails[splitIndex]) {
          bill.splitDetails[splitIndex].paymentStatus = 'paid';
          bill.splitDetails[splitIndex].paymentMethod = paymentMethod;
          bill.splitDetails[splitIndex].paidAt = new Date();
        }
      }
  
      // ⬇️ FIX: paymentStatus sahi se update karo
      if (bill.amountRemaining <= 0) {
        bill.paymentStatus = 'paid';
        bill.status = 'settled';
        bill.settledAt = new Date();
  
        // Update order status to paid
        await Order.findByIdAndUpdate(bill.order, { 
          paymentStatus: 'paid',
          status: 'paid'
        });
      } else if (bill.amountPaid > 0) {
        bill.paymentStatus = 'partial';
      }
  
      await bill.save();
  
      // ⬇️ FIX: Populate karke return karo taaki frontend ko complete data mile
      const updatedBill = await Bill.findById(bill._id)
        .populate('order', 'kotNumber items status')
        .populate('table', 'tableNumber')
        .populate('createdBy', 'name');
  
      // Socket notification
      const io = req.app.get('io');
      if (io) {
        io.to(`restaurant-${req.user.restaurant}`).emit('payment-received', {
          billId: bill._id,
          billNumber: bill.billNumber,
          amountPaid: bill.amountPaid,
          amountRemaining: bill.amountRemaining,
          paymentStatus: bill.paymentStatus
        });
      }
  
      res.status(200).json({
        success: true,
        message: `Payment of ₹${amount} received via ${paymentMethod.toUpperCase()}`,
        bill: updatedBill  // ⬇️ FIX: Populated bill bhejo
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  };
// ==========================================
// 📌 ADD DISCOUNT
// ==========================================
exports.addDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const { discountAmount, discountReason } = req.body;

    const bill = await Bill.findOne({
      _id: id,
      restaurant: req.user.restaurant,
      status: 'active'
    });

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    if (discountAmount >= bill.totalAmount) {
      return res.status(400).json({
        success: false,
        message: 'Discount cannot be greater than or equal to total amount'
      });
    }

    bill.discountAmount = discountAmount;
    bill.discountReason = discountReason || '';
    
    // Recalculate total
    const newTotal = bill.subtotal + bill.gstAmount - discountAmount;
    bill.totalAmount = newTotal > 0 ? newTotal : 0;
    
    // Recalculate remaining
    bill.amountRemaining = bill.totalAmount - bill.amountPaid;
    if (bill.amountRemaining < 0) bill.amountRemaining = 0;

    await bill.save();

    res.status(200).json({
      success: true,
      message: 'Discount applied successfully',
      bill
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET BILL RECEIPT DATA
// ==========================================
exports.getReceipt = async (req, res) => {
  try {
    const bill = await Bill.findOne({
      _id: req.params.id,
      restaurant: req.user.restaurant
    })
    .populate('order', 'kotNumber createdAt')
    .populate('table', 'tableNumber')
    .populate('restaurant', 'name address phone email')
    .populate('createdBy', 'name');

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    // Mark receipt as sent
    if (!bill.receiptSent) {
      bill.receiptSent = true;
      await bill.save();
    }

    res.status(200).json({
      success: true,
      receipt: bill
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET ACTIVE BILLS (For Dashboard)
// ==========================================
exports.getActiveBills = async (req, res) => {
  try {
    const bills = await Bill.find({
      restaurant: req.user.restaurant,
      status: 'active'
    })
    .populate('order', 'kotNumber')
    .populate('table', 'tableNumber')
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bills.length,
      bills
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 CANCEL BILL
// ==========================================
exports.cancelBill = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const bill = await Bill.findOne({
      _id: id,
      restaurant: req.user.restaurant,
      status: 'active'
    });

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found or already settled'
      });
    }

    bill.status = 'cancelled';
    bill.discountReason = reason || 'Cancelled by staff';
    await bill.save();

    res.status(200).json({
      success: true,
      message: 'Bill cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};