const express = require('express');
const router = express.Router();
const db = require('../../database/db');
const { requireAdmin } = require('../../middleware/auth');

// Drivers list
router.get('/', requireAdmin, (req, res) => {
  const status = req.query.status || 'all';
  
  let query = `
    SELECT d.*, u.full_name, u.email, u.phone,
           COUNT(o.id) as total_deliveries, 
          COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.delivery_fee ELSE 0 END), 0) as total_earnings
    FROM drivers d
    JOIN users u ON d.user_id = u.id
    LEFT JOIN orders o ON o.driver_id = d.id
  `;

  if (status !== 'all') {
    query += ` WHERE d.status = "${status}"`;
  }

  query += ' GROUP BY d.id ORDER BY d.created_at DESC';

  const drivers = db.prepare(query).all();

  res.render('admin/drivers/index', {
    title: 'إدارة السواقين',
    drivers,
    currentStatus: status
  });
});

// Driver details
router.get('/:id', requireAdmin, (req, res) => {
  const driver = db.prepare(`
    SELECT d.*, u.full_name, u.email, u.phone,
           COUNT(o.id) as total_deliveries
    FROM drivers d
    JOIN users u ON d.user_id = u.id
    LEFT JOIN orders o ON o.driver_id = d.id
    WHERE d.id = ?
    GROUP BY d.id
  `).get(req.params.id);

  const documents = db.prepare('SELECT * FROM driver_documents WHERE driver_id = ?').all(req.params.id);
  const recentOrders = db.prepare(`
    SELECT o.*, u.full_name as customer_name
    FROM orders o
    JOIN users u ON o.user_id = u.id
    WHERE o.driver_id = ?
    ORDER BY o.created_at DESC
    LIMIT 10
  `).all(req.params.id);

  res.render('admin/drivers/show', {
    title: driver.full_name,
    driver,
    documents,
    recentOrders
  });
});

// Approve driver
router.post('/:id/approve', requireAdmin, (req, res) => {
  db.prepare(`
    UPDATE drivers SET status = 'approved', approved_at = datetime('now')
    WHERE id = ?
  `).run(req.params.id);

  res.redirect(`/admin/drivers/${req.params.id}`);
});

// Reject driver
router.post('/:id/reject', requireAdmin, (req, res) => {
  db.prepare("UPDATE drivers SET status = 'rejected' WHERE id = ?").run(req.params.id);
  res.redirect(`/admin/drivers/${req.params.id}`);
});

module.exports = router;
