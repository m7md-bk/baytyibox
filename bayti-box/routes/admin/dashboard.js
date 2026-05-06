const express = require('express');
const router = express.Router();
const db = require('../../database/db');
const { requireAdmin } = require('../../middleware/auth');

// Admin Dashboard
router.get('/dashboard', requireAdmin, (req, res) => {
  // Get statistics
  const stats = {
    totalUsers: db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "customer"').get().count,
    totalDrivers: db.prepare('SELECT COUNT(*) as count FROM drivers').get().count,
    totalOrders: db.prepare('SELECT COUNT(*) as count FROM orders').get().count,
    activeSubscriptions: db.prepare('SELECT COUNT(*) as count FROM user_subscriptions WHERE status = "active"').get().count,
    
    revenue: db.prepare('SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE payment_status = "paid"').get().total,
    pendingOrders: db.prepare('SELECT COUNT(*) as count FROM orders WHERE status = "pending"').get().count,
    pendingDrivers: db.prepare('SELECT COUNT(*) as count FROM drivers WHERE status = "pending"').get().count
  };

  // Recent orders
  const recentOrders = db.prepare(`
    SELECT o.*, u.full_name as customer_name, s.name_ar as subscription_name
    FROM orders o
    JOIN users u ON o.user_id = u.id
    LEFT JOIN subscriptions s ON o.subscription_id = s.id
    ORDER BY o.created_at DESC
    LIMIT 10
  `).all();

  res.render('admin/dashboard', {
    title: 'لوحة التحكم',
    stats,
    recentOrders
  });
});

module.exports = router;
