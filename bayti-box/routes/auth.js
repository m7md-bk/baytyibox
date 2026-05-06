const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { checkNotLoggedIn } = require('../middleware/auth');

// Login page
router.get('/login', checkNotLoggedIn, (req, res) => {
  res.render('auth/login', { 
    title: 'تسجيل الدخول',
    error: null 
  });
});

// Login handler
router.post('/login', checkNotLoggedIn, (req, res) => {
  const { email, password, remember } = req.body;

  if (!email || !password) {
    return res.render('auth/login', { 
      title: 'تسجيل الدخول',
      error: 'الرجاء إدخال البريد الإلكتروني وكلمة المرور' 
    });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user) {
    return res.render('auth/login', { 
      title: 'تسجيل الدخول',
      error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' 
    });
  }

  const validPassword = bcrypt.compareSync(password, user.password);

  if (!validPassword) {
    return res.render('auth/login', { 
      title: 'تسجيل الدخول',
      error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' 
    });
  }

  // Set session
  req.session.userId = user.id;
  req.session.userRole = user.role;

  if (remember) {
    req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
  }

  // Redirect based on role
  if (user.role === 'admin') {
    return res.redirect('/admin/dashboard');
  } else if (user.role === 'driver') {
    return res.redirect('/driver/dashboard');
  } else {
    return res.redirect('/dashboard');
  }
});

// Register page
router.get('/register', checkNotLoggedIn, (req, res) => {
  res.render('auth/register', { 
    title: 'إنشاء حساب جديد',
    error: null,
    values: {}
  });
});

// Register handler
router.post('/register', checkNotLoggedIn, (req, res) => {
  const { full_name, email, phone, password, confirm_password } = req.body;

  // Validation
  if (!full_name || !email || !password) {
    return res.render('auth/register', { 
      title: 'إنشاء حساب جديد',
      error: 'الرجاء تعبئة جميع الحقول المطلوبة',
      values: req.body
    });
  }

  if (password !== confirm_password) {
    return res.render('auth/register', { 
      title: 'إنشاء حساب جديد',
      error: 'كلمات المرور غير متطابقة',
      values: req.body
    });
  }

  if (password.length < 6) {
    return res.render('auth/register', { 
      title: 'إنشاء حساب جديد',
      error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
      values: req.body
    });
  }

  // Check if email exists
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existingUser) {
    return res.render('auth/register', { 
      title: 'إنشاء حساب جديد',
      error: 'البريد الإلكتروني مسجل مسبقاً',
      values: req.body
    });
  }

  // Hash password
  const hashedPassword = bcrypt.hashSync(password, 10);

  // Insert user
  try {
    const result = db.prepare(`
      INSERT INTO users (full_name, email, phone, password, role)
      VALUES (?, ?, ?, ?, 'customer')
    `).run(full_name, email, phone || null, hashedPassword);

    // Set session
    req.session.userId = result.lastInsertRowid;
    req.session.userRole = 'customer';

    return res.redirect('/dashboard');
  } catch (error) {
    console.error('Registration error:', error);
    return res.render('auth/register', { 
      title: 'إنشاء حساب جديد',
      error: 'حدث خطأ أثناء إنشاء الحساب',
      values: req.body
    });
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error('Logout error:', err);
    res.redirect('/');
  });
});

module.exports = router;
