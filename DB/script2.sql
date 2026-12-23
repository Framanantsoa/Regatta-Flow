INSERT INTO categories (category_name) VALUES
('Mini'), 
('Standard'), 
('Maxi');


INSERT INTO points (point_value) VALUES
(25),
(18),
(15),
(12),
(10),
(8),
(6),
(4),
(2),
(1);


INSERT INTO ports (port_name, image_url) VALUES
('Manangareza River Port', '/ports/manangareza.webp'),
('Tapakala Pier', '/ports/tapakala.webp'),
('Ambodisaina Quay', '/ports/ambodisaina.webp'),
('Ivondro Pier', '/ports/ivondro.webp'),
('Manambato Pier', '/ports/manambato.webp'),
('Akanin''ny Nofy Dock', '/ports/akanin-ny-nofy.webp');


INSERT INTO port_distances (port_a_id, port_b_id, distance_nm) VALUES
-- Sprint & medium pairs (0.81 NM – 2.43 NM | 1.50 km – 4.50 km)
(1, 2, 0.81), -- Manangareza <-> Tapakala (1.50 km)
(1, 3, 1.78), -- Manangareza <-> Ambodisaina (3.30 km)
(1, 4, 3.08), -- Manangareza <-> Ivondro (5.70 km)
(2, 3, 0.97), -- Tapakala <-> Ambodisaina (1.80 km)
(2, 4, 2.27), -- Tapakala <-> Ivondro (4.20 km)
(3, 4, 1.30), -- Ambodisaina <-> Ivondro (2.40 km)
(5, 6, 2.43), -- Manambato <-> Akanin'ny Nofy (4.50 km)

-- Cross-sector channel pairs (connecting northern river stretch to southern lake stretch)
(1, 5, 4.86), -- Manangareza <-> Manambato (9.00 km)
(1, 6, 4.10), -- Manangareza <-> Akanin'ny Nofy (7.60 km)
(2, 5, 4.32), -- Tapakala <-> Manambato (8.00 km)
(2, 6, 3.56), -- Tapakala <-> Akanin'ny Nofy (6.60 km)
(3, 5, 3.67), -- Ambodisaina <-> Manambato (6.80 km)
(3, 6, 2.92), -- Ambodisaina <-> Akanin'ny Nofy (5.40 km)
(4, 5, 2.81), -- Ivondro <-> Manambato (5.20 km)
(4, 6, 2.16); -- Ivondro <-> Akanin'ny Nofy (4.00 km)


-- INSERT INTO seasons (season_name, season_year, start_date, end_date, status)
-- VALUES
--   ('2026 Championship Season', 2026, '2026-12-15', '2026-12-27', 'ACTIVE'),
--   ('2027 Championship Season', 2027, '2027-03-01', '2027-03-13', 'UPCOMING');
