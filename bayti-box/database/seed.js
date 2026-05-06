const db = require('./db');
const bcrypt = require('bcryptjs');

// Seed the database with initial data
function seedDatabase() {
  console.log('Starting database seeding...');

  // Insert Governorates
  const governorates = [
    { name_ar: 'عمان', name_en: 'Amman', delivery_fee: 1.50 },
    { name_ar: 'الزرقاء', name_en: 'Zarqa', delivery_fee: 1.00 },
    { name_ar: 'إربد', name_en: 'Irbid', delivery_fee: 1.75 },
    { name_ar: 'المفرق', name_en: 'Mafraq', delivery_fee: 2.00 },
    { name_ar: 'السلط', name_en: 'Salt', delivery_fee: 1.50 },
    { name_ar: 'جرش', name_en: 'Jerash', delivery_fee: 1.75 },
    { name_ar: 'عجلون', name_en: 'Ajloun', delivery_fee: 2.00 },
    { name_ar: 'العقبة', name_en: 'Aqaba', delivery_fee: 3.00 },
    { name_ar: 'الكرك', name_en: 'Karak', delivery_fee: 2.50 },
    { name_ar: 'مادبا', name_en: 'Madaba', delivery_fee: 1.50 },
    { name_ar: 'معان', name_en: 'Maan', delivery_fee: 3.00 },
    { name_ar: 'الطفيلة', name_en: 'Tafilah', delivery_fee: 2.50 }
  ];

  const insertGov = db.prepare(`
    INSERT OR IGNORE INTO governorates (name_ar, name_en, delivery_fee, is_active)
    VALUES (?, ?, ?, 1)
  `);

  for (const gov of governorates) {
    insertGov.run(gov.name_ar, gov.name_en, gov.delivery_fee);
  }

  console.log('✓ Governorates inserted');

  // Insert Categories
  const categories = [
    { name_ar: 'مشروبات', name_en: 'Beverages', icon: '💧' },
    { name_ar: 'تنظيف', name_en: 'Cleaning', icon: '🧼' },
    { name_ar: 'ورق ومحارم', name_en: 'Paper Products', icon: '🧻' },
    { name_ar: 'قهوة وشاي', name_en: 'Coffee & Tea', icon: '☕' },
    { name_ar: 'سناكات', name_en: 'Snacks', icon: '🍿' },
    { name_ar: 'غسيل', name_en: 'Laundry', icon: '👕' }
  ];

  const insertCat = db.prepare(`
    INSERT OR IGNORE INTO categories (name_ar, name_en, icon, sort_order)
    VALUES (?, ?, ?, ?)
  `);

  for (let i = 0; i < categories.length; i++) {
    insertCat.run(categories[i].name_ar, categories[i].name_en, categories[i].icon, i);
  }

  console.log('✓ Categories inserted');

  // Get category IDs
  const getCategory = db.prepare('SELECT id FROM categories WHERE name_ar = ?');
  const bevCatId = getCategory.get('مشروبات').id;
  const cleanCatId = getCategory.get('تنظيف').id;
  const paperCatId = getCategory.get('ورق ومحارم').id;
  const coffeeCatId = getCategory.get('قهوة وشاي').id;
  const snackCatId = getCategory.get('سناكات').id;
  const laundryCatId = getCategory.get('غسيل').id;

  // Insert Products
  const products = [
    { name_ar: 'كرتونة مياه 1.5L', name_en: 'Water Carton 1.5L', category_id: bevCatId, unit_price: 3.50, cost_price: 2.00, stock_quantity: 500 },
    { name_ar: 'جلي سائل 750ml', name_en: 'Liquid Detergent 750ml', category_id: cleanCatId, unit_price: 1.20, cost_price: 0.60, stock_quantity: 300 },
    { name_ar: 'كلور 1L', name_en: 'Chlorine 1L', category_id: cleanCatId, unit_price: 0.80, cost_price: 0.40, stock_quantity: 250 },
    { name_ar: 'محارم حمام 4 رول', name_en: 'Toilet Paper 4 Rolls', category_id: paperCatId, unit_price: 1.50, cost_price: 0.75, stock_quantity: 400 },
    { name_ar: 'رول نفايات كبير', name_en: 'Large Garbage Bags', category_id: paperCatId, unit_price: 2.00, cost_price: 1.00, stock_quantity: 200 },
    { name_ar: 'قهوة عربية 200g', name_en: 'Arabic Coffee 200g', category_id: coffeeCatId, unit_price: 8.00, cost_price: 4.50, stock_quantity: 150 },
    { name_ar: 'سناك مشكلة', name_en: 'Mixed Snacks', category_id: snackCatId, unit_price: 0.50, cost_price: 0.25, stock_quantity: 1000 },
    { name_ar: 'مسحوق غسيل 3kg', name_en: 'Laundry Powder 3kg', category_id: laundryCatId, unit_price: 5.50, cost_price: 3.00, stock_quantity: 100 },
    { name_ar: 'مناديل مطبخ 2 رول', name_en: 'Kitchen Towels 2 Rolls', category_id: paperCatId, unit_price: 2.50, cost_price: 1.25, stock_quantity: 200 }
  ];

  const insertProd = db.prepare(`
    INSERT OR IGNORE INTO products (name_ar, name_en, category_id, unit_price, cost_price, stock_quantity, is_active)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `);

  for (const prod of products) {
    insertProd.run(prod.name_ar, prod.name_en, prod.category_id, prod.unit_price, prod.cost_price, prod.stock_quantity);
  }

  console.log('✓ Products inserted');

  // Get product IDs
  const getProd = db.prepare('SELECT id FROM products WHERE name_ar = ?');
  const waterId = getProd.get('كرتونة مياه 1.5L').id;
  const jelliId = getProd.get('جلي سائل 750ml').id;
  const chlorineId = getProd.get('كلور 1L').id;
  const tissuesId = getProd.get('محارم حمام 4 رول').id;
  const garbageId = getProd.get('رول نفايات كبير').id;
  const coffeeId = getProd.get('قهوة عربية 200g').id;
  const snackId = getProd.get('سناك مشكلة').id;
  const powderId = getProd.get('مسحوق غسيل 3kg').id;
  const kitchenTissuesId = getProd.get('مناديل مطبخ 2 رول').id;

  // Insert Subscriptions (Packages)
  const subscriptions = [
    {
      name_ar: 'باقة عزابية',
      name_en: 'Bachelor Package',
      description_ar: 'مثالية للشخص الواحد، طلاب، وموظفين. توفر كل ما تحتاجه بأسبوعياً.',
      description_en: 'Perfect for single person, students, and employees.',
      price: 19.99,
      target_audience_ar: 'شخص واحد، طلاب، موظفين',
      target_audience_en: 'Single person, Students, Employees',
      deliveries_per_week: 1,
      savings_percentage: 15,
      badge_type: 'students',
      badge_text_ar: 'مناسب للطلاب',
      badge_text_en: 'Perfect for Students',
      sort_order: 1
    },
    {
      name_ar: 'باقة عائلة صغيرة',
      name_en: 'Small Family Package',
      description_ar: 'مثالية للعائلات الصغيرة من 3-4 أشخاص. الباقة الأكثر طلباً.',
      description_en: 'Perfect for small families of 3-4 people.',
      price: 39.99,
      target_audience_ar: '3 إلى 4 أشخاص',
      target_audience_en: '3 to 4 People',
      deliveries_per_week: 2,
      savings_percentage: 20,
      badge_type: 'popular',
      badge_text_ar: 'الأكثر طلبًا',
      badge_text_en: 'Most Popular',
      sort_order: 2
    },
    {
      name_ar: 'باقة عائلة كبيرة',
      name_en: 'Large Family Package',
      description_ar: 'مثالية للعائلات الكبيرة من 5-7 أشخاص. توفر أكبر نسبة توفير.',
      description_en: 'Perfect for large families of 5-7 people.',
      price: 69.99,
      target_audience_ar: '5 إلى 7 أشخاص',
      target_audience_en: '5 to 7 People',
      deliveries_per_week: 3,
      savings_percentage: 25,
      badge_type: 'savings',
      badge_text_ar: 'الأكثر توفيرًا',
      badge_text_en: 'Best Savings',
      sort_order: 3
    }
  ];

  const insertSub = db.prepare(`
    INSERT OR IGNORE INTO subscriptions 
    (name_ar, name_en, description_ar, description_en, price, target_audience_ar, target_audience_en, 
     deliveries_per_week, savings_percentage, badge_type, badge_text_ar, badge_text_en, is_active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  for (const sub of subscriptions) {
    insertSub.run(
      sub.name_ar, sub.name_en, sub.description_ar, sub.description_en,
      sub.price, sub.target_audience_ar, sub.target_audience_en,
      sub.deliveries_per_week, sub.savings_percentage,
      sub.badge_type, sub.badge_text_ar, sub.badge_text_en,
      sub.sort_order
    );
  }

  console.log('✓ Subscriptions inserted');

  // Get subscription IDs
  const getSub = db.prepare('SELECT id FROM subscriptions WHERE name_ar = ?');
  const bachelorSubId = getSub.get('باقة عزابية').id;
  const smallFamSubId = getSub.get('باقة عائلة صغيرة').id;
  const largeFamSubId = getSub.get('باقة عائلة كبيرة').id;

  // Insert Subscription Items
  const subItems = [
    // Bachelor Package
    { subscription_id: bachelorSubId, product_id: waterId, quantity: 2 },
    { subscription_id: bachelorSubId, product_id: jelliId, quantity: 2 },
    { subscription_id: bachelorSubId, product_id: chlorineId, quantity: 2 },
    { subscription_id: bachelorSubId, product_id: tissuesId, quantity: 4 },
    { subscription_id: bachelorSubId, product_id: garbageId, quantity: 2 },
    { subscription_id: bachelorSubId, product_id: coffeeId, quantity: 1 },
    { subscription_id: bachelorSubId, product_id: snackId, quantity: 8 },
    
    // Small Family Package
    { subscription_id: smallFamSubId, product_id: waterId, quantity: 5 },
    { subscription_id: smallFamSubId, product_id: jelliId, quantity: 4 },
    { subscription_id: smallFamSubId, product_id: chlorineId, quantity: 4 },
    { subscription_id: smallFamSubId, product_id: tissuesId, quantity: 8 },
    { subscription_id: smallFamSubId, product_id: powderId, quantity: 2 },
    { subscription_id: smallFamSubId, product_id: garbageId, quantity: 4 },
    { subscription_id: smallFamSubId, product_id: snackId, quantity: 15 },
    { subscription_id: smallFamSubId, product_id: coffeeId, quantity: 2 },
    
    // Large Family Package
    { subscription_id: largeFamSubId, product_id: waterId, quantity: 10 },
    { subscription_id: largeFamSubId, product_id: jelliId, quantity: 6 },
    { subscription_id: largeFamSubId, product_id: chlorineId, quantity: 6 },
    { subscription_id: largeFamSubId, product_id: tissuesId, quantity: 12 },
    { subscription_id: largeFamSubId, product_id: powderId, quantity: 3 },
    { subscription_id: largeFamSubId, product_id: garbageId, quantity: 6 },
    { subscription_id: largeFamSubId, product_id: snackId, quantity: 25 },
    { subscription_id: largeFamSubId, product_id: coffeeId, quantity: 3 },
    { subscription_id: largeFamSubId, product_id: kitchenTissuesId, quantity: 4 }
  ];

  const insertSubItem = db.prepare(`
    INSERT OR IGNORE INTO subscription_items (subscription_id, product_id, quantity, is_customizable)
    VALUES (?, ?, ?, 1)
  `);

  for (const item of subItems) {
    insertSubItem.run(item.subscription_id, item.product_id, item.quantity);
  }

  console.log('✓ Subscription items inserted');

  // Create Admin User
  const adminEmail = 'admin@baytibox.jo';
  const adminPassword = bcrypt.hashSync('Admin123!', 10);
  
  const insertAdmin = db.prepare(`
    INSERT OR IGNORE INTO users (email, password, full_name, phone, role)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertAdmin.run(adminEmail, adminPassword, 'مدير النظام', '0790000000', 'admin');

  console.log('✓ Admin user created (admin@baytibox.jo / Admin123!)');

  // Create sample customer
  const customerPassword = bcrypt.hashSync('Customer123!', 10);
  insertAdmin.run('customer@test.com', customerPassword, 'أحمد محمد', '0791234567', 'customer');

  console.log('✓ Sample customer created (customer@test.com / Customer123!)');

  // Calculate next week reset date
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const weekResetDate = nextWeek.toISOString().split('T')[0];

  // Create sample active subscription
  const getUserId = db.prepare('SELECT id FROM users WHERE email = ?');
  const customerId = getUserId.get('customer@test.com').id;

  const insertUserSub = db.prepare(`
    INSERT OR IGNORE INTO user_subscriptions 
    (user_id, subscription_id, status, start_date, week_reset_date, deliveries_used_this_week)
    VALUES (?, ?, 'active', date('now'), ?, 0)
  `);

  insertUserSub.run(customerId, smallFamSubId, weekResetDate);

  console.log('✓ Sample subscription created');

  // Insert analytics sample data
  const today = new Date().toISOString().split('T')[0];
  const insertAnalytics = db.prepare(`
    INSERT INTO analytics (metric_name, metric_value, metric_date)
    VALUES (?, ?, ?)
  `);

  insertAnalytics.run('total_revenue', 1500.00, today);
  insertAnalytics.run('total_orders', 45, today);
  insertAnalytics.run('active_subscriptions', 28, today);
  insertAnalytics.run('new_users', 5, today);

  console.log('✓ Analytics data inserted');

  console.log('\n✅ Database seeding completed successfully!');
}

// Run seeding if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
