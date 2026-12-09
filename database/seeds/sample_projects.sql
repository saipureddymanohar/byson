-- sample_projects.sql
-- Default admin: admin@example.com / Admin@12345  (CHANGE THIS IN PRODUCTION)
-- Seed images are SVG placeholders served from backend/uploads/projects/.

BEGIN;

INSERT INTO admin_users (email, password_hash) VALUES
('admin@example.com', '$2a$10$PDfSPFuROTT.4v60nBTLIu2H5NcEy.PKqSMDOcj6e0lzFo2qn0IaW')
ON CONFLICT (email) DO NOTHING;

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
