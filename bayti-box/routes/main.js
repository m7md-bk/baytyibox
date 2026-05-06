const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Home page
router.get('/', (req, res) => {
  // Get active subscriptions
  const subscriptions = db.prepare(`
    SELECT * FROM subscriptions 
    WHERE is_active = 1 
    ORDER BY sort_order ASC
  `).all();

  res.render('index', {
    title: 'الصفحة الرئيسية',
    subscriptions,
    features: [
      {
        icon: '📦',
        title: 'باقات شهرية',
        description: 'اختر الباقة المناسبة لاحتياجات منزلك'
      },
      {
        icon: '🚚',
        title: 'توصيل مجاني',
        description: 'توصيل مجاني حسب عدد مرات الباقة'
      },
      {
        icon: '💰',
        title: 'توفير ممتاز',
        description: 'وفر حتى 25% مقارنة بالشراء العادي'
      },
      {
        icon: '⏰',
        title: 'توفير الوقت',
        description: 'لا داعي للذهاب للسوبرماركت'
      }
    ],
    howItWorks: [
      { step: 1, title: 'اختر باقتك', description: 'تصفح الباقات واختر الأنسب لك' },
      { step: 2, title: 'خصص محتوياتها', description: 'عدّل المنتجات حسب رغبتك' },
      { step: 3, title: 'حدد عنوانك', description: 'أضف عنوان التوصيل بدقة' },
      { step: 4, title: 'استلم طلبك', description: 'يوصلك السواق لباب البيت' }
    ]
  });
});

// Packages page
router.get('/packages', (req, res) => {
  const subscriptions = db.prepare(`
    SELECT * FROM subscriptions 
    WHERE is_active = 1 
    ORDER BY price ASC
  `).all();

  res.render('packages/index', {
    title: 'الباقات',
    subscriptions
  });
});

// Package details
router.get('/packages/:id', (req, res) => {
  const subscription = db.prepare(`
    SELECT * FROM subscriptions WHERE id = ? AND is_active = 1
  `).get(req.params.id);

  if (!subscription) {
    return res.status(404).redirect('/packages');
  }

  // Get subscription items with product details
  const items = db.prepare(`
    SELECT si.*, p.name_ar as product_name, p.unit_price, p.image_url
    FROM subscription_items si
    JOIN products p ON si.product_id = p.id
    WHERE si.subscription_id = ?
  `).all(subscription.id);

  // Calculate total value if bought separately
  let totalValue = 0;
  items.forEach(item => {
    totalValue += item.unit_price * item.quantity;
  });

  res.render('packages/show', {
    title: subscription.name_ar,
    subscription,
    items,
    totalValue,
    savings: ((totalValue - subscription.price) / totalValue * 100).toFixed(0)
  });
});

module.exports = router;
