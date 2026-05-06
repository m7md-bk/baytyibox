const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { requireAuth } = require('../middleware/auth');

// Dashboard - Main user dashboard
router.get('/dashboard', requireAuth, (req, res) => {
  const userId = req.session.userId;

  // Get user's active subscription
  const userSubscription = db.prepare(`
    SELECT us.*, s.name_ar as subscription_name, s.price, s.deliveries_per_week,
           s.badge_text_ar
    FROM user_subscriptions us
    JOIN subscriptions s ON us.subscription_id = s.id
    WHERE us.user_id = ? AND us.status = 'active'
  `).get(userId);

  // Get recent orders
  const recentOrders = db.prepare(`
    SELECT o.*, g.name_ar as governorate_name
    FROM orders o
    LEFT JOIN governorates g ON o.governorate_id = g.id
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC
    LIMIT 5
  `).all(userId);

  // Get delivery stats
  let deliveriesRemaining = 0;
  let weekResetDate = null;

  if (userSubscription) {
    deliveriesRemaining = userSubscription.deliveries_per_week - userSubscription.deliveries_used_this_week;
    weekResetDate = userSubscription.week_reset_date;
  }

  res.render('dashboard/index', {
    title: 'لوحة التحكم',
    userSubscription,
    recentOrders,
    deliveriesRemaining,
    weekResetDate
  });
});

module.exports = router;
