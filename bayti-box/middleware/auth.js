const session = require('express-session');
const db = require('../database/db');

// Authentication middleware
const authMiddleware = (req, res, next) => {
  if (req.session && req.session.userId) {
    // Fetch user from database
    const user = db.prepare('SELECT id, email, full_name, role FROM users WHERE id = ?').get(req.session.userId);
    if (user) {
      req.user = user;
      res.locals.user = user;
      res.locals.isLoggedIn = true;
    } else {
      req.user = null;
      res.locals.user = null;
      res.locals.isLoggedIn = false;
    }
  } else {
    req.user = null;
    res.locals.user = null;
    res.locals.isLoggedIn = false;
  }
  next();
};

// Require authentication
const requireAuth = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.redirect('/login');
  }
  next();
};

// Require admin
const requireAdmin = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.redirect('/login');
  }
  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.session.userId);
  if (!user || user.role !== 'admin') {
    return res.status(403).redirect('/');
  }
  next();
};

// Require driver
const requireDriver = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.redirect('/login');
  }
  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.session.userId);
  if (!user || user.role !== 'driver') {
    return res.status(403).redirect('/');
  }
  next();
};

// Check if already logged in
const checkNotLoggedIn = (req, res, next) => {
  if (req.session && req.session.userId) {
    if (req.user && req.user.role === 'admin') {
      return res.redirect('/admin/dashboard');
    } else if (req.user && req.user.role === 'driver') {
      return res.redirect('/driver/dashboard');
    }
    return res.redirect('/dashboard');
  }
  next();
};

module.exports = {
  authMiddleware,
  requireAuth,
  requireAdmin,
  requireDriver,
  checkNotLoggedIn
};
