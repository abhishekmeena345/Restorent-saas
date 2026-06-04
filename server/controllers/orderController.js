const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');

// ==========================================
// 📌 PLACE ORDER (Customer/Waiter)
// ==========================================
exports.placeOrder = async (req, res) => {
  try {
    const { tableId, items } = req.body;
    
    // Table check karo
    const table = await Table.findOne({
      _id: tableId,
      restaurant: req.user.restaurant
    });
    
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }
    
    // Items ka detail lao aur total calculate karo
    let totalAmount = 0;
    const orderItems = [];
    
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      if (!menuItem || !menuItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `Item not available: ${item.menuItemId}`
        });
      }
      
      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions || ''
      });
      
      totalAmount += menuItem.price * item.quantity;
    }
    
    // Order create karo
    const order = await Order.create({
      restaurant: req.user.restaurant,
      table: tableId,
      items: orderItems,
      totalAmount,
      status: 'pending'
    });
    
    // Table status update karo → occupied
    await Table.findByIdAndUpdate(tableId, { status: 'occupied' });
    
    // ==========================================
    // 🔥 SOCKET.IO: Real-time notification to KDS
    // ==========================================
    const io = req.app.get('io');
    if (io) {
      io.to(`kitchen-${req.user.restaurant}`).emit('new-order', {
        _id: order._id,
        kotNumber: order.kotNumber,
        table: { tableNumber: table.tableNumber },
        items: orderItems,
        totalAmount,
        status: 'pending',
        createdAt: order.createdAt
      });
    }
    
    res.status(201).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET ALL ORDERS
// ==========================================
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      restaurant: req.user.restaurant
    })
    .populate('table', 'tableNumber')
    .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET SINGLE ORDER
// ==========================================
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      restaurant: req.user.restaurant
    }).populate('table', 'tableNumber');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 UPDATE ORDER STATUS (UPDATED WITH AUTO BILL)
// ==========================================
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.user.restaurant },
      { status, updatedAt: Date.now() },
      { new: true }
    ).populate('table', 'tableNumber');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // 🔔 AUTO GENERATE BILL when order is served
    if (status === 'served') {
      const Bill = require('../models/Bill');
      
      // Check if bill already exists
      const existingBill = await Bill.findOne({ order: order._id });
      
      if (!existingBill) {
        const subtotal = order.totalAmount;
        const gstRate = 5;
        const gstAmount = (subtotal * gstRate) / 100;
        const totalAmount = subtotal + gstAmount;

        const billItems = order.items.map(item => ({
          menuItem: item.menuItem,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          amount: item.price * item.quantity
        }));

        await Bill.create({
          restaurant: req.user.restaurant,
          order: order._id,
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
      }
    }

    // Socket notification for status update
    const io = req.app.get('io');
    if (io) {
      io.to(`kitchen-${req.user.restaurant}`).emit('order-updated', {
        orderId: order._id,
        status: order.status
      });
    }

    res.status(200).json({
      success: true,
      order,
      message: status === 'served' ? 'Order served & bill auto-generated' : 'Status updated'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 GET ORDERS BY STATUS (Kitchen Display ke liye)
// ==========================================
exports.getOrdersByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    
    const orders = await Order.find({
      restaurant: req.user.restaurant,
      status
    })
    .populate('table', 'tableNumber')
    .sort({ createdAt: 1 });
    
    res.status(200).json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};