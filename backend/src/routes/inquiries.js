const express = require('express');
const rateLimit = require('express-rate-limit');
const pool = require('../config/db');
const requireAdmin = require('../middleware/auth');
const { blueprintUpload, removeFiles } = require('../config/multer');

const router = express.Router();

const SERVICES = ['industrial_civil', 'aluminum_works', 'office_furniture', 'home_furniture', 'other'];
const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];

const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests from this address. Please call us instead.' },
});

// POST /api/inquiries  (public) - multipart with optional "blueprint" file
router.post('/', submitLimiter, (req, res, next) => {
  blueprintUpload(req, res, async (uploadErr) => {
    if (uploadErr) return next(uploadErr);
    const file = req.file;
    try {
      const { customer_name, phone, email, service_category, project_scope } = req.body;

      if (!customer_name || !customer_name.trim()) {
        throw Object.assign(new Error('Enter your name.'), { status: 400 });
      }
      if (!phone || !/^[+\d][\d\s-]{6,19}$/.test(phone.trim())) {
        throw Object.assign(new Error('Enter a valid phone number.'), { status: 400 });
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        throw Object.assign(new Error('Enter a valid email address.'), { status: 400 });
      }
      if (!SERVICES.includes(service_category)) {
        throw Object.assign(new Error('Choose the service you need.'), { status: 400 });
      }
      if (!project_scope || project_scope.trim().length < 10) {
        throw Object.assign(new Error('Describe your project in at least 10 characters.'), { status: 400 });
      }

      const { rows } = await pool.query(
        `INSERT INTO inquiries (customer_name, phone, email, service_category, project_scope, blueprint_file_url)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, created_at`,
        [
          customer_name.trim(), phone.trim(), email ? email.trim() : null, service_category,
          project_scope.trim(), file ? `/uploads/blueprints/${file.filename}` : null,
        ]
      );
      res.status(201).json({ message: 'Request received. We will call you within one working day.', ...rows[0] });
    } catch (err) {
      if (file) removeFiles([file]);
      next(err);
    }
  });
});

// GET /api/inquiries?status=  (admin)
router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.query;
    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${STATUSES.join(', ')}.` });
    }
    const { rows } = await pool.query(
      `SELECT * FROM inquiries ${status ? 'WHERE status = $1' : ''} ORDER BY created_at DESC`,
      status ? [status] : []
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/inquiries/:id/status  (admin)
router.patch('/:id(\\d+)/status', requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${STATUSES.join(', ')}.` });
    }
    const { rows } = await pool.query('UPDATE inquiries SET status = $1 WHERE id = $2 RETURNING *', [
      status, req.params.id,
    ]);
    if (!rows[0]) return res.status(404).json({ message: 'Inquiry not found.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
