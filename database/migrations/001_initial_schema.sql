-- 001_initial_schema.sql
-- Core schema for the contractor portfolio and lead-generation app.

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
