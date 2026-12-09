# Byson: Portfolio and Lead-Generation App

A full-stack website for a contractor in industrial and civil works, aluminum works, and office and home furniture.
Visitors browse a filterable portfolio and send quote requests with floor plans attached. The owner manages projects
and leads from an admin panel.

```
.
├── frontend/   React + Vite + Tailwind CSS + Axios + Lucide Icons
├── backend/    Node.js + Express + pg + Multer + JWT
├── database/   migrations/001_initial_schema.sql, seeds/sample_projects.sql
└── docker-compose.yml
```

## Quick start with Docker

```bash
docker compose up --build
```

| Service  | URL                          |
|----------|------------------------------|
| Website  | http://localhost:5173        |
| Admin    | http://localhost:5173/admin  |
| API      | http://localhost:5000/api    |

On first start PostgreSQL runs the migration and the seed file automatically.

**Default admin (from the seed file): `admin@example.com` / `Admin@12345`. Change this before going live** (see below).

To reset the database: `docker compose down -v && docker compose up --build`.

## Running without Docker

Requirements: Node.js 20+, PostgreSQL 14+.

```bash
# 1. Database
createdb byson_db
cd backend
cp .env.example .env          # set DATABASE_URL and JWT_SECRET
npm install
npm run migrate -- --seed     # applies database/migrations and database/seeds

# 2. API  (http://localhost:5000)
npm run dev

# 3. Website  (http://localhost:5173)
cd ../frontend
cp .env.example .env          # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

## Environment variables

| File             | Variable        | Purpose                                              |
|------------------|-----------------|------------------------------------------------------|
| `backend/.env`   | `PORT`          | API port (default 5000)                              |
|                  | `DATABASE_URL`  | PostgreSQL connection string                         |
|                  | `JWT_SECRET`    | Secret used to sign admin tokens                     |
|                  | `CORS_ORIGIN`   | Comma-separated allowed website origins              |
| `frontend/.env`  | `VITE_API_URL`  | API base URL, for example `http://localhost:5000/api` |

For Docker, set `JWT_SECRET`, `CORS_ORIGIN` and `VITE_API_URL` in a root `.env` file; `docker-compose.yml` reads them.
`VITE_API_URL` is baked in at build time, so rebuild the frontend after changing it.

## API reference

| Method | Route                           | Auth   | Description                                                       |
|--------|---------------------------------|--------|-------------------------------------------------------------------|
| GET    | `/api/projects?category=&featured=true` | public | Projects with `cover_image` and an `images` gallery         |
| GET    | `/api/projects/:id`             | public | One project with all images                                       |
| POST   | `/api/projects`                 | admin  | Multipart: project fields + `images` files + optional `cover_index` |
| DELETE | `/api/projects/:id`             | admin  | Deletes the project, its image rows and uploaded files           |
| POST   | `/api/inquiries`                | public | Multipart: quote fields + optional `blueprint` file (PDF/image)   |
| GET    | `/api/inquiries?status=`        | admin  | List leads, newest first                                          |
| PATCH  | `/api/inquiries/:id/status`     | admin  | Body `{ "status": "new|contacted|quoted|won|lost" }`              |
| POST   | `/api/auth/login`               | public | Body `{ email, password }`, returns `{ token }`                   |
| GET    | `/api/health`                   | public | Database connectivity check                                       |

Categories: `industrial_civil`, `aluminum_works`, `office_furniture`, `home_furniture`.
Admin requests send `Authorization: Bearer <token>`; the frontend does this automatically.

## Customising

- **Brand, phone, WhatsApp number, address, metrics, testimonials:** edit `frontend/src/data/site.js`.
  The WhatsApp number uses country code plus number with no `+` or spaces.
  The metrics, testimonials and service lead times are sample text, so replace them with real figures.
- **Colours and fonts:** `frontend/tailwind.config.js` (Deep Charcoal `#1E242B`, Teak/Amber `#C87D32`, Off-white `#F7F8FA`).
- **Map:** `frontend/src/pages/Contact.jsx` embeds a Google Maps search from `SITE.mapQuery`. Swap in your share-embed URL for an exact pin.
- **Sample photos:** the seeded projects use SVG placeholders in `backend/uploads/projects/seed-*.svg`. Delete the sample projects in the admin panel and upload real photos.

## Before going to production

1. Change the admin password. Generate a hash with `cd backend && npm run hash -- "new-password"` and run
   `UPDATE admin_users SET password_hash = '<hash>' WHERE email = 'admin@example.com';` (or insert a new admin and remove the default).
2. Set a long random `JWT_SECRET` and the real website origin in `CORS_ORIGIN`.
3. Change the PostgreSQL password in `docker-compose.yml` and stop publishing port 5432.
4. Serve the site over HTTPS (for example behind Caddy, Nginx or a cloud load balancer).
5. Back up the `pgdata` volume and `backend/uploads/`. Blueprints are served from `/uploads/blueprints/` with unguessable
   file names but without a login; move them behind an authenticated route if your customers send sensitive plans.
6. The admin token is stored in `localStorage` and expires after 8 hours.
