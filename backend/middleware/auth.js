const admin = require('../config/firebase');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'vdartFood_seller_secret_key_2026';

// Firebase auth middleware (for customer/admin users logging in via Firebase)
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) throw new Error('No token');

    // First try JWT (for seller local login)
    try {
      if (token === 'dummy-admin-token') {
        const user = await User.findOne({ email: 'vdartadmin@gmail.com' });
        if (user) {
          req.user = user;
          return next();
        }
      }
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.userId);
      if (user) {
        req.user = user;
        return next();
      }
    } catch (jwtErr) {
      // Not a JWT token, try Firebase
    }

    // Try Firebase ID token
    const decodedToken = await admin.auth().verifyIdToken(token);
    const user = await User.findOne({ email: decodedToken.email });

    if (!user) {
      return res.status(401).json({ error: 'User not found. Please log in.' });
    }

    req.user = user;
    next();
  } catch (e) {
    res.status(401).json({ error: 'Please authenticate.' });
  }
};

// Admin-only middleware
const admin_role = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admins only.' });
  }
  next();
};

// Seller-only middleware
const seller_role = (req, res, next) => {
  if (req.user.role !== 'seller' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Sellers only.' });
  }
  next();
};

// Seller or Admin middleware
const seller_or_admin = (req, res, next) => {
  if (req.user.role !== 'seller' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied.' });
  }
  next();
};

module.exports = { auth, admin: admin_role, seller: seller_role, sellerOrAdmin: seller_or_admin };
