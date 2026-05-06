const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { requireAuth } = require('../middleware/auth');

// Profile page
router.get('/profile', requireAuth, (req, res) => {
  const userId = req.session.userId;

  const user = db.prepare(`
    SELECT id, full_name, email, phone, created_at
    FROM users WHERE id = ?
  `).get(userId);

  res.render('profile/index', {
    title: 'الملف الشخصي',
    user,
    success: null,
    error: null
  });
});

// Update profile
router.post('/profile', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const { full_name, phone } = req.body;

  if (!full_name) {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    return res.render('profile/index', {
      title: 'الملف الشخصي',
      user,
      success: null,
      error: 'الاسم الكامل مطلوب'
    });
  }

  db.prepare(`
    UPDATE users SET full_name = ?, phone = ? WHERE id = ?
  `).run(full_name, phone || null, userId);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);

  res.render('profile/index', {
    title: 'الملف الشخصي',
    user,
    success: 'تم تحديث البيانات بنجاح',
    error: null
  });
});

// Addresses page
router.get('/addresses', requireAuth, (req, res) => {
  const userId = req.session.userId;

  const addresses = db.prepare(`
    SELECT a.*, g.name_ar as governorate_name
    FROM addresses a
    LEFT JOIN governorates g ON a.governorate_id = g.id
    WHERE a.user_id = ?
    ORDER BY a.is_default DESC, a.created_at DESC
  `).all(userId);

  const governorates = db.prepare(`
    SELECT * FROM governorates WHERE is_active = 1
  `).all();

  res.render('profile/addresses', {
    title: 'عناويني',
    addresses,
    governorates
  });
});

// Add address
router.post('/addresses', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const { governorate_id, area, street, building_number, apartment_number, floor, notes, is_default } = req.body;

  if (!area || !governorate_id) {
    return res.redirect('/addresses');
  }

  // If default, unset other defaults
  if (is_default) {
    db.prepare(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`).run(userId);
  }

  db.prepare(`
    INSERT INTO addresses (user_id, governorate_id, area, street, building_number, apartment_number, floor, notes, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, governorate_id, area, street || null, building_number || null, 
         apartment_number || null, floor || null, notes || null, is_default ? 1 : 0);

  res.redirect('/addresses');
});

// Set default address
router.post('/addresses/:id/set-default', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const addressId = req.params.id;

  // Verify address belongs to user
  const address = db.prepare('SELECT id FROM addresses WHERE id = ? AND user_id = ?').get(addressId, userId);
  if (!address) {
    return res.status(404).redirect('/addresses');
  }

  db.prepare(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`).run(userId);
  db.prepare(`UPDATE addresses SET is_default = 1 WHERE id = ?`).run(addressId);

  res.redirect('/addresses');
});

// Delete address
router.post('/addresses/:id/delete', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const addressId = req.params.id;

  // Verify address belongs to user
  const address = db.prepare('SELECT id FROM addresses WHERE id = ? AND user_id = ?').get(addressId, userId);
  if (!address) {
    return res.status(404).redirect('/addresses');
  }

  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(addressId, userId);

  res.redirect('/addresses');
});

module.exports = router;
