const fs = require('fs');
const path = require('path');
const pool = require('./db');
const { UPLOAD_ROOT } = require('./multer');

const SCHEMA_SQL = `
BEGIN;

CREATE TABLE IF NOT EXISTS admin_users (
    id            SERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
    id              SERIAL PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    category        VARCHAR(30)  NOT NULL
                    CHECK (category IN ('industrial_civil', 'aluminum_works', 'office_furniture', 'home_furniture')),
    client_type     VARCHAR(100),
    location        VARCHAR(150),
    materials_used  TEXT,
    description     TEXT,
    completion_date DATE,
    is_featured     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_category ON projects (category);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects (is_featured) WHERE is_featured = TRUE;

CREATE TABLE IF NOT EXISTS project_images (
    id         SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    image_url  TEXT NOT NULL,
    is_cover   BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_project_images_project ON project_images (project_id);

CREATE TABLE IF NOT EXISTS inquiries (
    id                 SERIAL PRIMARY KEY,
    customer_name      VARCHAR(150) NOT NULL,
    phone              VARCHAR(30)  NOT NULL,
    email              VARCHAR(255),
    service_category   VARCHAR(30)  NOT NULL
                       CHECK (service_category IN ('industrial_civil', 'aluminum_works', 'office_furniture', 'home_furniture', 'other')),
    project_scope      TEXT NOT NULL,
    blueprint_file_url TEXT,
    status             VARCHAR(20) NOT NULL DEFAULT 'new'
                       CHECK (status IN ('new', 'contacted', 'quoted', 'won', 'lost')),
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries (status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries (created_at DESC);

COMMIT;
`;

const SEED_ADMIN_SQL = `
INSERT INTO admin_users (email, password_hash) VALUES
('admin@example.com', '$2a$10$PDfSPFuROTT.4v60nBTLIu2H5NcEy.PKqSMDOcj6e0lzFo2qn0IaW')
ON CONFLICT (email) DO NOTHING;
`;

const SEED_PROJECTS_SQL = `
BEGIN;

WITH p AS (
  INSERT INTO projects (title, category, client_type, location, materials_used, description, completion_date, is_featured) VALUES
  ('Steel Fabrication Shed, Auto Components Plant', 'industrial_civil', 'Manufacturing', 'Visakhapatnam, AP',
   'ISMB steel sections, GI purlins, 0.5 mm colour-coated roofing sheets, M25 grade concrete footings',
   'A 12,000 sq ft pre-engineered shed with a 9 m eave height and a 5-tonne EOT crane runway. Fabrication was done in our workshop and erected on site in 38 days, with RCC footings and an industrial epoxy floor.',
   '2025-03-18', TRUE),
  ('Corporate Office Interiors with Gypsum False Ceiling', 'industrial_civil', 'IT Services Company', 'Hyderabad, TS',
   'Gypsum boards, GI channel framework, acoustic mineral-fibre tiles, vitrified flooring, fire-rated paint',
   'Turnkey fit-out of a 6,500 sq ft office floor: demolition, civil modifications, cove-lit false ceilings, partition framing, electrical conduiting and final finishing handed over in 60 days.',
   '2025-07-02', FALSE),
  ('Structural Glazing Facade, Showroom Building', 'aluminum_works', 'Automobile Dealership', 'Vijayawada, AP',
   '6 mm + 12 mm air gap + 6 mm toughened low-E glass, anodised aluminium framing, structural silicone',
   'A double-height unitised glazing facade covering 2,200 sq ft with thermal-break framing. Designed to reduce solar heat gain while keeping the showroom fully visible from the highway.',
   '2025-05-11', TRUE),
  ('ACP Cladding and Sliding Windows, Diagnostic Centre', 'aluminum_works', 'Healthcare', 'Kakinada, AP',
   '4 mm ACP panels with PE coating, powder-coated aluminium sliding windows, EPDM gaskets, SS fasteners',
   'External ACP cladding over 3,800 sq ft with concealed fixing, plus 42 sliding windows with mosquito mesh tracks. Waterproof joints were tested before handover.',
   '2025-01-29', FALSE),
  ('Executive Cabin and 40-Seat Workstation Cluster', 'office_furniture', 'Financial Services', 'Visakhapatnam, AP',
   '18 mm pre-laminated MR plywood, 25 mm solid teak edge banding, powder-coated MS legs, cable management trays',
   'A 40-seat modular workstation cluster with privacy screens, an L-shaped executive desk in teak veneer, and a 12-seat conference table with built-in power and data ports.',
   '2025-08-14', TRUE),
  ('Boardroom Conference Table and Storage Wall', 'office_furniture', 'Law Firm', 'Hyderabad, TS',
   'BWP-grade plywood, American walnut veneer, PU finish, soft-close hardware, tempered glass inserts',
   'A 14-seat boardroom table with integrated cable wells and a matching floor-to-ceiling storage wall with lockable file cabinets.',
   '2024-11-20', FALSE),
  ('Modular Kitchen and Wardrobes, 3BHK Apartment', 'home_furniture', 'Residential', 'Visakhapatnam, AP',
   'BWP marine plywood, 1.5 mm acrylic shutters, Hettich soft-close hardware, quartz countertop, anodised aluminium profiles',
   'An L-shaped modular kitchen with tall pantry units, plus three full-height wardrobes with loft storage and internal lighting. Installed over 21 days.',
   '2025-06-05', TRUE),
  ('Solid Teak Dining Set and Carved Main Door', 'home_furniture', 'Residential', 'Rajahmundry, AP',
   'Seasoned Burma teak, hand-carved panels, brass fittings, melamine polish',
   'A six-seater solid teak dining table with matching chairs and a hand-carved main door, built with traditional joinery and finished in a hard-wearing melamine polish.',
   '2024-12-12', FALSE)
  RETURNING id, category
)
INSERT INTO project_images (project_id, image_url, is_cover)
SELECT id, '/uploads/projects/seed-' || category || '.svg', TRUE FROM p
UNION ALL
SELECT id, '/uploads/projects/seed-' || category || '-2.svg', FALSE FROM p;

COMMIT;
`;

/** Ensures upload subdirectories exist and bundled seed SVGs are present (e.g. over fresh persistent volumes). */
function ensureSeedAssets() {
  const seedSrc = path.join(__dirname, '..', 'assets', 'seed-projects');
  const projectsDir = path.join(UPLOAD_ROOT, 'projects');
  const blueprintsDir = path.join(UPLOAD_ROOT, 'blueprints');

  fs.mkdirSync(projectsDir, { recursive: true });
  fs.mkdirSync(blueprintsDir, { recursive: true });

  if (!fs.existsSync(seedSrc)) return;
  for (const file of fs.readdirSync(seedSrc)) {
    const dest = path.join(projectsDir, file);
    if (!fs.existsSync(dest)) {
      fs.copyFileSync(path.join(seedSrc, file), dest);
    }
  }
}

/** Retries PostgreSQL connectivity on boot, applies schema idempotently, and seeds initial data once. */
async function ensureDatabaseReady(maxAttempts = 10, delayMs = 2000) {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await pool.query('SELECT 1');
      break;
    } catch (err) {
      if (attempt === maxAttempts) throw err;
      console.log(`Waiting for PostgreSQL (${attempt}/${maxAttempts})...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  await pool.query(SCHEMA_SQL);
  await pool.query(SEED_ADMIN_SQL);

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM projects');
  if (rows[0].count === 0) {
    await pool.query(SEED_PROJECTS_SQL);
    console.log('Seeded initial sample projects.');
  }
}

module.exports = { ensureSeedAssets, ensureDatabaseReady };
