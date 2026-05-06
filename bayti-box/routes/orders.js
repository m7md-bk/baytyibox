const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { requireAuth } = require('../middleware/auth');

// Orders page
router.get('/orders', requireAuth, (req, res) => {
  const userId = req.session.userId;

  const orders = db.prepare(`
    SELECT o.*, g.name_ar as governorate_name, s.name_ar as subscription_name
    FROM orders o
    LEFT JOIN governorates g ON o.governorate_id = g.id
    LEFT JOIN subscriptions s ON o.subscription_id = s.id
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC
  `).all(userId);

  res.render('orders/index', {
    title: 'طلباتي',
    orders
  });
});

// Order details
router.get('/orders/:id', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const orderId = req.params.id;

  const order = db.prepare(`
    SELECT o.*, g.name_ar as governorate_name, s.name_ar as subscription_name,
           d.full_name as driver_name, d.phone as driver_phone
    FROM orders o
    LEFT JOIN governorates g ON o.governorate_id = g.id
    LEFT JOIN subscriptions s ON o.subscription_id = s.id
    LEFT JOIN drivers dr ON o.driver_id = dr.id
    LEFT JOIN users d ON dr.user_id = d.id
    WHERE o.id = ? AND o.user_id = ?
  `).get(orderId, userId);

  if (!order) {
    return res.status(404).redirect('/orders');
  }

  // Get order items
  const items = db.prepare(`
    SELECT * FROM order_items WHERE order_id = ?
  `).all(orderId);

  res.render('orders/show', {
    title: `طلب #${order.order_number}`,
    order,
    items
  });
});

module.exports = router;
