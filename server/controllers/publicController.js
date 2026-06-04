const MenuCategory = require('../models/MenuCategory');
const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');
const Table = require('../models/Table');
const Order = require('../models/Order');

// ==========================================
// 📌 GET MENU BY TABLE (Public - No Auth)
// ==========================================
exports.getMenuByTable = async (req, res) => {
  try {
    const { qrCode } = req.params;
    
    const table = await Table.findOne({ qrCode }).populate('restaurant');
    
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Invalid QR code'
      });
    }
    
    const restaurantId = table.restaurant._id;
    
    const categories = await MenuCategory.find({
      restaurant: restaurantId,
      isActive: true
    }).sort({ order: 1 });
    
    const menuItems = await MenuItem.find({
      restaurant: restaurantId,
      isAvailable: true
    }).populate('category', 'name');
    
    res.status(200).json({
      success: true,
      restaurantName: table.restaurant.name,
      tableNumber: table.tableNumber,
      categories,
      menuItems
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 📌 PLACE ORDER (Public - No Auth, via QR)
// ==========================================
exports.placeOrder = async (req, res) => {
  try {
    const { qrCode, items } = req.body;
    
    // Find table by QR code
    const table = await Table.findOne({ qrCode }).populate('restaurant');
    
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Invalid QR code'
      });
    }
    
    const restaurantId = table.restaurant._id;
    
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
      restaurant: restaurantId,
      table: table._id,
      items: orderItems,
      totalAmount,
      status: 'pending'
    });
    
    // Table status update karo → occupied
    await Table.findByIdAndUpdate(table._id, { status: 'occupied' });
    
    // ==========================================
    // 🔥 SOCKET.IO: Real-time notification to KDS
    // ==========================================
    const io = req.app.get('io');
    if (io) {
      io.to(`kitchen-${restaurantId}`).emit('new-order', {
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
      order: {
        _id: order._id,
        kotNumber: order.kotNumber,
        totalAmount,
        status: order.status
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};