const express = require('express');
const router = express.Router();
const db = require('../../database/db');
const { requireAdmin } = require('../../middleware/auth');

// Orders list
router.get('/', requireAdmin, (req, res) => {
  const status = req.query.status || 'all';
  
  let query = `
    SELECT o.*, u.full_name as customer_name, u.email as customer_email,
           s.name_ar as subscription_name, g.name_ar as governorate_name
    FROM orders o
    JOIN users u ON o.user_id = u.id
    LEFT JOIN subscriptions s ON o.subscription_id = s.id
    LEFT JOIN governorates g ON o.governorate_id = g.id
  `;

  if (status !== 'all') {
    query += ` WHERE o.status = "${status}"`;
  }

  query += ' ORDER BY o.created_at DESC LIMIT 50';

  const orders = db.prepare(query).all();

  res.render('admin/orders/index', {
    title: 'إدارة الطلبات',
    orders,
    currentStatus: status
  });
});

// Order details
router.get('/:id', requireAdmin, (req, res) => {
  const order = db.prepare(`
    SELECT o.*, u.full_name as customer_name, u.email as customer_email, u.phone as customer_phone,
           s.name_ar as subscription_name, g.name_ar as governorate_name,
           a.area, a.street, a.building_number, a.apartment_number, a.notes,
           d.full_name as driver_name
    FROM orders o
    JOIN users u ON o.user_id = u.id
    LEFT JOIN subscriptions s ON o.subscription_id = s.id
    LEFT JOIN governorates g ON o.governorate_id = g.id
    LEFT JOIN addresses a ON o.address_id = a.id
    LEFT JOIN drivers dr ON o.driver_id = dr.id
    LEFT JOIN users d ON dr.user_id = d.id
    WHERE o.id = ?
  `).get(req.params.id);

  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(req.params.id);
  const drivers = db.prepare(`
    SELECT d.*, u.full_name, u.phone 
    FROM drivers d 
    JOIN users u ON d.user_id = u.id 
    WHERE d.status = 'approved' AND d.is_online = 1
  `).all();

  res.render('admin/orders/show', {
    title: `طلب #${order.order_number}`,
    order,
    items,
    drivers
  });
});

// Update order status
router.post('/:id/status', requireAdmin, (req, res) => {
  const { status, driver_id } = req.body;

  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);

  if (driver_id && status === 'out_for_delivery') {
    db.prepare('UPDATE orders SET driver_id = ? WHERE id = ?').run(driver_id, req.params.id);
  }

  res.redirect(`/admin/orders/${req.params.id}`);
});

module.exports = router;
