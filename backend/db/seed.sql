-- ServHub Seed Data — Perundurai Region
-- Run AFTER migrations

-- Seed locations
INSERT INTO locations (name, lat, lng, radius_km) VALUES
  ('Perundurai', 11.2742, 77.5827, 15.0),
  ('Erode', 11.3410, 77.7172, 20.0)
ON CONFLICT DO NOTHING;

-- Seed categories
INSERT INTO categories (name, icon) VALUES
  ('AC Services', 'wind'),
  ('Plumbing', 'droplets'),
  ('Electrical', 'zap'),
  ('Painting', 'paintbrush'),
  ('Appliance Repair', 'settings')
ON CONFLICT (name) DO NOTHING;

-- Seed provider users (role=provider, onboarded=true)
INSERT INTO users (email, role, onboarded, is_active) VALUES
  ('kongu.ac@servhub.in', 'provider', TRUE, TRUE),
  ('cooltech.hvac@servhub.in', 'provider', TRUE, TRUE),
  ('apex.ac@servhub.in', 'provider', TRUE, TRUE),
  ('perundurai.plumbing@servhub.in', 'provider', TRUE, TRUE),
  ('powergrid.elec@servhub.in', 'provider', TRUE, TRUE),
  ('erode.asianpaints@servhub.in', 'provider', TRUE, TRUE)
ON CONFLICT (email) DO NOTHING;

-- Seed provider profiles
WITH user_ids AS (
  SELECT id, email FROM users WHERE email IN (
    'kongu.ac@servhub.in',
    'cooltech.hvac@servhub.in',
    'apex.ac@servhub.in',
    'perundurai.plumbing@servhub.in',
    'powergrid.elec@servhub.in',
    'erode.asianpaints@servhub.in'
  )
),
cats AS (SELECT id, name FROM categories)
INSERT INTO providers (user_id, company_name, location, lat, lng, category_id, years_experience, base_price, available, rating, review_count)
SELECT
  u.id,
  v.company_name,
  v.location,
  v.lat,
  v.lng,
  (SELECT id FROM cats WHERE name = v.category),
  v.years_exp,
  v.base_price,
  TRUE,
  v.rating,
  v.review_count
FROM user_ids u
JOIN (VALUES
  ('kongu.ac@servhub.in',            'Kongu AC Works',             'Perundurai Main Rd', 11.2761, 77.5842, 'AC Services',  12, 450.00, 4.9, 112),
  ('cooltech.hvac@servhub.in',       'CoolTech HVAC Services',     'Perundurai RS',      11.2728, 77.5798, 'AC Services',   8, 550.00, 4.8,  84),
  ('apex.ac@servhub.in',             'Apex Multi-Brand AC',        'Santhaimedu',        11.2712, 77.5811, 'AC Services',  15, 400.00, 4.6, 150),
  ('perundurai.plumbing@servhub.in', 'Perundurai Plumbing Co.',    'Perundurai',         11.2748, 77.5835, 'Plumbing',     10, 350.00, 4.9,  96),
  ('powergrid.elec@servhub.in',      'PowerGrid Electricals',      'Perundurai Main Rd', 11.2755, 77.5820, 'Electrical',   18, 300.00, 4.8, 120),
  ('erode.asianpaints@servhub.in',   'Erode Asian Paints Pro',     'Perundurai RS',      11.2738, 77.5790, 'Painting',      6, 800.00, 5.0,  45)
) AS v(email, company_name, location, lat, lng, category, years_exp, base_price, rating, review_count)
ON u.email = v.email
ON CONFLICT (user_id) DO NOTHING;

-- Seed supported brands
WITH p AS (SELECT p.id, u.email FROM providers p JOIN users u ON u.id = p.user_id)
INSERT INTO supported_brands (provider_id, brand_name)
SELECT p.id, b.brand_name
FROM p
JOIN (VALUES
  ('kongu.ac@servhub.in',            'Blue Star Only'),
  ('cooltech.hvac@servhub.in',       'Mitsubishi'),
  ('cooltech.hvac@servhub.in',       'Daikin'),
  ('apex.ac@servhub.in',             'LG'),
  ('apex.ac@servhub.in',             'Samsung'),
  ('apex.ac@servhub.in',             'Voltas'),
  ('apex.ac@servhub.in',             'Multi-Brand AC'),
  ('perundurai.plumbing@servhub.in', 'Astral Pipes'),
  ('perundurai.plumbing@servhub.in', 'Finolex'),
  ('powergrid.elec@servhub.in',      'Havells Certified'),
  ('powergrid.elec@servhub.in',      'Schneider'),
  ('erode.asianpaints@servhub.in',   'Asian Paints Exclusively')
) AS b(email, brand_name) ON p.email = b.email;

-- Seed admin user
INSERT INTO users (email, role, onboarded, is_active) VALUES
  ('admin@servhub.in', 'admin', TRUE, TRUE)
ON CONFLICT (email) DO NOTHING;
