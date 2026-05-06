const express = require('express');
const session = require('express-session');
const path = require('path');
const db = require('./database/db');

// Import routes
const mainRoutes = require('./routes/main');
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const ordersRoutes = require('./routes/orders');
const profileRoutes = require('./routes/profile');
const adminDashboardRoutes = require('./routes/admin/dashboard');
const adminProductsRoutes = require('./routes/admin/products');
const adminOrdersRoutes = require('./routes/admin/orders');
const adminDriversRoutes = require('./routes/admin/drivers');

// Import middleware
const { authMiddleware } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'baytibox-secret-key-2024-jordan',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Apply auth middleware
app.use(authMiddleware);

// Routes
app.use('/', mainRoutes);
app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/', ordersRoutes);
app.use('/', profileRoutes);

// Admin routes
app.use('/admin', adminDashboardRoutes);
app.use('/admin/products', adminProductsRoutes);
app.use('/admin/orders', adminOrdersRoutes);
app.use('/admin/drivers', adminDriversRoutes);

// Error handling
app.use((req, res, next) => {
  res.status(404).render('error', {
    title: 'صفحة غير موجودة',
    message: 'الصفحة التي تبحث عنها غير موجودة',
    error: { status: 404 }
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).render('error', {
    title: 'خطأ',
    message: err.message || 'حدث خطأ غير متوقع',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║   🏠 Bayti Box - منصة احتياجات المنزل            ║
║                                                   ║
║   Server running on http://localhost:${PORT}       ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
  `);
});

module.exports = app;
