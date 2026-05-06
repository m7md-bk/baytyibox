const express = require('express');
const router = express.Router();
const db = require('../../database/db');
const { requireAdmin } = require('../../middleware/auth');

// Products list
router.get('/', requireAdmin, (req, res) => {
  const products = db.prepare(`
    SELECT p.*, c.name_ar as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY p.name_ar
  `).all();

  const categories = db.prepare('SELECT * FROM categories ORDER BY name_ar').all();

  res.render('admin/products/index', {
    title: 'إدارة المنتجات',
    products,
    categories
  });
});

// Add product
router.post('/', requireAdmin, (req, res) => {
  const { name_ar, name_en, category_id, unit_price, cost_price, stock_quantity } = req.body;

  if (!name_ar || !unit_price) {
    return res.redirect('/admin/products');
  }

  db.prepare(`
    INSERT INTO products (name_ar, name_en, category_id, unit_price, cost_price, stock_quantity)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name_ar, name_en || null, category_id || null, unit_price, cost_price || 0, stock_quantity || 0);

  res.redirect('/admin/products');
});

// Update product
router.post('/:id/update', requireAdmin, (req, res) => {
  const productId = req.params.id;
  const { name_ar, name_en, category_id, unit_price, cost_price, stock_quantity, is_active } = req.body;

  db.prepare(`
    UPDATE products 
    SET name_ar = ?, name_en = ?, category_id = ?, unit_price = ?, cost_price = ?, 
        stock_quantity = ?, is_active = ?
    WHERE id = ?
  `).run(name_ar, name_en || null, category_id || null, unit_price, cost_price || 0, 
         stock_quantity || 0, is_active ? 1 : 0, productId);

  res.redirect('/admin/products');
});

// Delete product
router.post('/:id/delete', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.redirect('/admin/products');
});

module.exports = router;
