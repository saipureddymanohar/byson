const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const UPLOAD_ROOT = path.join(__dirname, '..', '..', 'uploads');
const PROJECT_DIR = path.join(UPLOAD_ROOT, 'projects');
const BLUEPRINT_DIR = path.join(UPLOAD_ROOT, 'blueprints');

[PROJECT_DIR, BLUEPRINT_DIR].forEach((dir) => fs.mkdirSync(dir, { recursive: true }));

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const BLUEPRINT_TYPES = [...IMAGE_TYPES, 'application/pdf'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, file.fieldname === 'blueprint' ? BLUEPRINT_DIR : PROJECT_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '');
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = file.fieldname === 'blueprint' ? BLUEPRINT_TYPES : IMAGE_TYPES;
  if (allowed.includes(file.mimetype)) return cb(null, true);
  const err = new Error(
    file.fieldname === 'blueprint'
      ? 'Blueprints must be a PDF, JPG, PNG or WebP file.'
      : 'Project photos must be JPG, PNG or WebP files.'
  );
  err.status = 400;
  cb(err);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 12 },
});

// Admin: up to 12 photos in field "images"
const projectUpload = upload.array('images', 12);
// Public: a single optional file in field "blueprint"
const blueprintUpload = upload.single('blueprint');

// Remove files from disk when a request fails after upload
const removeFiles = (files = []) => {
  files.forEach((f) => fs.unlink(f.path, () => {}));
};

module.exports = { projectUpload, blueprintUpload, removeFiles, UPLOAD_ROOT };
