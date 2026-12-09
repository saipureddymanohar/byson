const express = require('express');
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const requireAdmin = require('../middleware/auth');
const { projectUpload, removeFiles, UPLOAD_ROOT } = require('../config/multer');

const router = express.Router();

const CATEGORIES = ['industrial_civil', 'aluminum_works', 'office_furniture', 'home_furniture'];

const PROJECT_SELECT = `
  SELECT p.*,
    (SELECT i.image_url FROM project_images i WHERE i.project_id = p.id
       ORDER BY i.is_cover DESC, i.id ASC LIMIT 1) AS cover_image,
    COALESCE((SELECT json_agg(json_build_object('id', i.id, 'image_url', i.image_url, 'is_cover', i.is_cover)
       ORDER BY i.is_cover DESC, i.id ASC) FROM project_images i WHERE i.project_id = p.id), '[]'::json) AS images
  FROM projects p`;

function setPublicCache(req, res) {
  res.set('Vary', 'Authorization');
  if (req.headers.authorization) {
    res.set('Cache-Control', 'no-store');
  } else {
    res.set('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
  }
}

// GET /api/projects?category=&featured=true
router.get('/', async (req, res, next) => {
  try {
    const { category, featured } = req.query;
    const where = [];
    const params = [];

    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ message: `Category must be one of: ${CATEGORIES.join(', ')}.` });
      }
      params.push(category);
      where.push(`p.category = $${params.length}`);
    }
    if (featured === 'true') where.push('p.is_featured = TRUE');

    const sql = `${PROJECT_SELECT}
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY p.is_featured DESC, p.completion_date DESC NULLS LAST, p.id DESC`;
    const { rows } = await pool.query(sql, params);
    setPublicCache(req, res);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:id
router.get('/:id(\\d+)', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`${PROJECT_SELECT} WHERE p.id = $1`, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Project not found.' });
    setPublicCache(req, res);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/projects  (admin) - multipart: fields + images[]
router.post('/', requireAdmin, (req, res, next) => {
  projectUpload(req, res, async (uploadErr) => {
    if (uploadErr) return next(uploadErr);

    const files = req.files || [];
    const client = await pool.connect();
    try {
      const {
        title, category, client_type, location, materials_used,
        description, completion_date, is_featured, cover_index,
      } = req.body;

      if (!title || !title.trim()) throw Object.assign(new Error('Enter a project title.'), { status: 400 });
      if (!CATEGORIES.includes(category)) {
        throw Object.assign(new Error('Choose a valid project category.'), { status: 400 });
      }

      await client.query('BEGIN');
      const { rows } = await client.query(
        `INSERT INTO projects
          (title, category, client_type, location, materials_used, description, completion_date, is_featured)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
        [
          title.trim(), category, client_type || null, location || null, materials_used || null,
          description || null, completion_date || null, is_featured === 'true' || is_featured === 'on',
        ]
      );
      const projectId = rows[0].id;

      const coverIdx = Math.min(Math.max(parseInt(cover_index, 10) || 0, 0), Math.max(files.length - 1, 0));
      for (let i = 0; i < files.length; i += 1) {
        await client.query(
          'INSERT INTO project_images (project_id, image_url, is_cover) VALUES ($1,$2,$3)',
          [projectId, `/uploads/projects/${files[i].filename}`, i === coverIdx]
        );
      }
      await client.query('COMMIT');

      const created = await pool.query(`${PROJECT_SELECT} WHERE p.id = $1`, [projectId]);
      res.status(201).json(created.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      removeFiles(files);
      next(err);
    } finally {
      client.release();
    }
  });
});

// DELETE /api/projects/:id  (admin)
router.delete('/:id(\\d+)', requireAdmin, async (req, res, next) => {
  try {
    const imgs = await pool.query('SELECT image_url FROM project_images WHERE project_id = $1', [req.params.id]);
    const { rowCount } = await pool.query('DELETE FROM projects WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ message: 'Project not found.' });

    // Delete uploaded files from disk, but keep the bundled sample placeholders
    imgs.rows.forEach(({ image_url }) => {
      const name = path.basename(image_url);
      if (!image_url.startsWith('/uploads/projects/') || name.startsWith('seed-')) return;
      fs.unlink(path.join(UPLOAD_ROOT, 'projects', name), () => {});
    });
    res.json({ message: 'Project deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
