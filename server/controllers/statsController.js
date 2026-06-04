const Order = require('../models/Order');
const Table = require('../models/Table');

// ==========================================
// 📌 GET DASHBOARD STATS
// ==========================================
exports.getStats = async (req, res) => {
  try {
    const restaurantId = req.user.restaurant;

    // 1. Total Orders (aaj ke)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayOrders = await Order.find({
      restaurant: restaurantId,
      createdAt: { $gte: today }
    });

    const totalOrders = todayOrders.length;

    // 2. Today's Revenue (paid orders ka total)
    const todayRevenue = todayOrders
      .filter(order => order.status === 'paid')
      .reduce((sum, order) => sum + order.totalAmount, 0);

    // 3. Active Tables (occupied ya reserved)
    const activeTables = await Table.countDocuments({
      restaurant: restaurantId,
      status: { $in: ['occupied', 'reserved'] },
      isActive: true
    });

    // 4. Total Tables
    const totalTables = await Table.countDocuments({
      restaurant: restaurantId,
      isActive: true
    });

    // 5. Pending Orders (kitchen ke liye)
    const pendingOrders = await Order.countDocuments({
      restaurant: restaurantId,
      status: { $in: ['pending', 'preparing'] }
    });

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        todayRevenue,
        activeTables,
        totalTables,
        pendingOrders
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};