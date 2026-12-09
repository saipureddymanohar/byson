const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const pool = require('../config/db');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Try again in 15 minutes.' },
});

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Enter your email and password.' });
    }

    const { rows } = await pool.query(
      'SELECT id, email, password_hash FROM admin_users WHERE email = $1',
      [String(email).trim().toLowerCase()]
    );
    const admin = rows[0];
    const valid = admin && (await bcrypt.compare(password, admin.password_hash));
    if (!valid) return res.status(401).json({ message: 'Email or password is incorrect.' });

    const token = jwt.sign({ id: admin.id, email: admin.email }, process.env.JWT_SECRET, {
      expiresIn: '8h',
    });
    res.json({ token, admin: { id: admin.id, email: admin.email } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
