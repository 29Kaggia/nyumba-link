-- House Hunt Nairobi — Seed Data
-- Password for ALL seeded users: password123

-- ==========================
-- USERS (1 admin, 1 owner, 3 tenants)
-- ==========================
INSERT INTO users (name, email, password, phone, role, created, modified) VALUES
('Lewis Kagia', 'admin2@househunt.co.ke', '$2y$10$OAthR5oyZCvrP12PkKN9keWQDqfr/79Pz7bN8nKMlw2F6K2FRwW8m', '0712345678', 'admin', NOW(), NOW()),
('Moses Wambua', 'owner@househunt.co.ke', '$2y$10$OAthR5oyZCvrP12PkKN9keWQDqfr/79Pz7bN8nKMlw2F6K2FRwW8m', '0799001122', 'owner', NOW(), NOW()),
('Wanjiru Kamau', 'wanjiru@example.com', '$2y$10$OAthR5oyZCvrP12PkKN9keWQDqfr/79Pz7bN8nKMlw2F6K2FRwW8m', '0722334455', 'tenant', NOW(), NOW()),
('Brian Otieno', 'brian@example.com', '$2y$10$OAthR5oyZCvrP12PkKN9keWQDqfr/79Pz7bN8nKMlw2F6K2FRwW8m', '0733445566', 'tenant', NOW(), NOW()),
('Faith Njeri', 'faith@example.com', '$2y$10$OAthR5oyZCvrP12PkKN9keWQDqfr/79Pz7bN8nKMlw2F6K2FRwW8m', '0744556677', 'tenant', NOW(), NOW());

-- admin_id for listings below = 1 (Lewis Kagia, the only admin)

-- ==========================
-- LISTINGS (15 Nairobi properties)
-- ==========================
INSERT INTO listings (title, description, price, listing_type, property_type, bedrooms, bathrooms, size_sqft, neighborhood, city, address, latitude, longitude, status, admin_id, created, modified) VALUES
('Modern 2BR Apartment in Kilimani', 'Two-bedroom, two-bathroom apartment on Argwings Kodhek Road in Kilimani. The 1,100 sq ft unit has a fitted kitchen, backup generator and secure parking, with Yaya Centre nearby.', 75000.00, 'rent', 'apartment', 2, 2, 1100, 'Kilimani', 'Nairobi', 'Argwings Kodhek Rd', -1.2921, 36.7872, 'available', 1, NOW(), NOW()),
('Cozy Bedsitter in South B', 'Bedsitter with one bathroom on Muhoho Avenue in South B. Water and security are included, and South B Shopping Centre is nearby.', 12000.00, 'rent', 'bedsitter', 0, 1, 300, 'South B', 'Nairobi', 'Muhoho Ave', -1.3141, 36.8296, 'available', 1, NOW(), NOW()),
('Spacious 4BR Maisonette in Karen', 'Four-bedroom, four-bathroom house on Karen Road with 3,200 sq ft of space. The home is in a gated community and includes a garden, DSQ and borehole water.', 250000.00, 'rent', 'house', 4, 4, 3200, 'Karen', 'Nairobi', 'Karen Rd', -1.3193, 36.7076, 'available', 1, NOW(), NOW()),
('3BR Apartment for Sale in Lavington', 'Three-bedroom, three-bathroom apartment on James Gichuru Road in Lavington. This 1,800 sq ft home has lift access, a gym and a swimming pool.', 18500000.00, 'sale', 'apartment', 3, 3, 1800, 'Lavington', 'Nairobi', 'James Gichuru Rd', -1.2757, 36.7695, 'available', 1, NOW(), NOW()),
('Studio Apartment in Westlands', 'Studio with one bathroom on Woodvale Grove in Westlands. The 450 sq ft unit is within walking distance of Sarit Centre.', 35000.00, 'rent', 'studio', 0, 1, 450, 'Westlands', 'Nairobi', 'Woodvale Grove', -1.2648, 36.8036, 'available', 1, NOW(), NOW()),
('1BR Apartment in Ruaka', 'One-bedroom, one-bathroom apartment on Ruaka-Banana Road. The 650 sq ft unit is in a gated compound with parking, near Two Rivers Mall.', 28000.00, 'rent', 'apartment', 1, 1, 650, 'Ruaka', 'Nairobi', 'Ruaka-Banana Rd', -1.2085, 36.7796, 'available', 1, NOW(), NOW()),
('4BR Villa for Sale in Runda', 'Four-bedroom, five-bathroom house on Runda Grove with 4,500 sq ft of space. The property includes a swimming pool, staff quarters and a mature garden.', 55000000.00, 'sale', 'house', 4, 5, 4500, 'Runda', 'Nairobi', 'Runda Grove', -1.2158, 36.8155, 'available', 1, NOW(), NOW()),
('2BR Apartment in Kileleshwa', 'Two-bedroom, two-bathroom apartment on Othaya Road in Kileleshwa. The 1,000 sq ft unit has backup water and CCTV, with Kileleshwa Primary School nearby.', 65000.00, 'rent', 'apartment', 2, 2, 1000, 'Kileleshwa', 'Nairobi', 'Othaya Rd', -1.2795, 36.7833, 'available', 1, NOW(), NOW()),
('Bedsitter in Umoja', 'Bedsitter with one bathroom in Umoja Innercore. The 280 sq ft unit is in a secure compound, near Umoja Market.', 9000.00, 'rent', 'bedsitter', 0, 1, 280, 'Umoja', 'Nairobi', 'Umoja Innercore', -1.2833, 36.9010, 'available', 1, NOW(), NOW()),
('3BR House for Sale in South C', 'Three-bedroom, three-bathroom bungalow on Muhoho Avenue Extension in South C. The 2,200 sq ft home sits on a quarter-acre plot.', 22000000.00, 'sale', 'house', 3, 3, 2200, 'South C', 'Nairobi', 'Muhoho Ave Ext', -1.3181, 36.8225, 'available', 1, NOW(), NOW()),
('1BR Apartment in Kasarani', 'One-bedroom, one-bathroom apartment on Mwiki Road in Kasarani. The 550 sq ft unit is in a newly built block near Thika Superhighway.', 18000.00, 'rent', 'apartment', 1, 1, 550, 'Kasarani', 'Nairobi', 'Mwiki Rd', -1.2231, 36.8989, 'available', 1, NOW(), NOW()),
('2BR Apartment in Roysambu', 'Two-bedroom, two-bathroom apartment on Lumumba Drive in Roysambu. The 900 sq ft unit is in a gated compound with parking, near Thika Road Mall.', 45000.00, 'rent', 'apartment', 2, 2, 900, 'Roysambu', 'Nairobi', 'Lumumba Dr', -1.2179, 36.8899, 'available', 1, NOW(), NOW()),
('5BR Townhouse for Sale in Kitisuru', 'Five-bedroom, five-bathroom house on Kitisuru Road with 5,000 sq ft of space. The townhouse is in a gated estate, close to international schools.', 65000000.00, 'sale', 'house', 5, 5, 5000, 'Kitisuru', 'Nairobi', 'Kitisuru Rd', -1.2247, 36.7997, 'available', 1, NOW(), NOW()),
('1BR Apartment in Donholm', 'One-bedroom, one-bathroom apartment on Outer Ring Road in Donholm. The 600 sq ft unit is close to Donholm Shopping Centre and matatu routes.', 20000.00, 'rent', 'apartment', 1, 1, 600, 'Donholm', 'Nairobi', 'Outer Ring Rd', -1.2921, 36.8817, 'available', 1, NOW(), NOW()),
('Studio in Parklands', 'Furnished studio with one bathroom on Parklands Road. The 400 sq ft unit is near Aga Khan Hospital.', 32000.00, 'rent', 'studio', 0, 1, 400, 'Parklands', 'Nairobi', 'Parklands Rd', -1.2626, 36.8172, 'taken', 1, NOW(), NOW());

-- ==========================
-- LISTING IMAGES (one primary image for every seeded listing)
-- ==========================
INSERT INTO listing_images (listing_id, image_path, is_primary, created) VALUES
(1, 'img/listings/1786115531_malcolm-shadrach-_r80LCluvVM-unsplash.jpg', 1, NOW()),
(2, 'img/listings/1786106307_2025-11-06.png', 1, NOW()),
(3, 'img/listings/1786116452_pexels-lwhphoto-18153132.jpg', 1, NOW()),
(4, 'img/listings/1786116911_pexels-phat-tr-ng-1662052981-38035093.jpg', 1, NOW()),
(5, 'img/listings/1786114620_marlene-celine-nordvik-5q1KnUjtjaM-unsplash.jpg', 1, NOW()),
(6, 'img/listings/1786113421_mika-baumeister-PL7K02i4s9g-unsplash.jpg', 1, NOW()),
(7, 'img/listings/1786113481_pierre-chatel-innocenti-gxyeia7Syuk-unsplash.jpg', 1, NOW()),
(8, 'img/listings/1786114432_isaac-quesada-s34TlUTPIf4-unsplash.jpg', 1, NOW()),
(9, 'img/listings/1786115850_malcolm-shadrach-_r80LCluvVM-unsplash.jpg', 1, NOW()),
(10, 'img/listings/1786116483_pexels-lwhphoto-18153132.jpg', 1, NOW()),
(11, 'img/listings/1786116499_pexels-kimsanxw-46102905-17550172.jpg', 1, NOW()),
(12, 'img/listings/1786116695_pexels-akram-bouchar-106103116-10357202.jpg', 1, NOW()),
(13, 'img/listings/1786116713_pexels-mahmoud-zakariya-2154822140-34604972.jpg', 1, NOW()),
(14, 'img/listings/1786116748_pexels-dirar-2151182219-33308568.jpg', 1, NOW()),
(15, 'img/listings/1786281066_pexels-tubarones-15407615.jpg', 1, NOW());

-- ==========================
-- FAVORITES (sample, for testing)
-- ==========================
INSERT INTO favorites (user_id, listing_id, created) VALUES
(2, 1, NOW()),
(2, 4, NOW()),
(3, 3, NOW()),
(4, 6, NOW());
