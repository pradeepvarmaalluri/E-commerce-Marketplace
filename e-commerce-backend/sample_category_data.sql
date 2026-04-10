-- Sample Category Data for Testing
-- This script creates sample categories to test the category management features

-- Insert root categories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Electronics', 'Electronic devices and accessories', 'https://example.com/electronics.jpg', NULL, true, NOW(), NOW()),
('Clothing', 'Fashion and apparel', 'https://example.com/clothing.jpg', NULL, true, NOW(), NOW()),
('Home & Garden', 'Home improvement and garden supplies', 'https://example.com/home-garden.jpg', NULL, true, NOW(), NOW()),
('Sports & Outdoors', 'Sports equipment and outdoor gear', 'https://example.com/sports.jpg', NULL, true, NOW(), NOW());

-- Get the IDs of root categories (assuming they start from 1)
-- Insert Electronics subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Smartphones', 'Mobile phones and accessories', 'https://example.com/smartphones.jpg', 1, true, NOW(), NOW()),
('Laptops', 'Portable computers and accessories', 'https://example.com/laptops.jpg', 1, true, NOW(), NOW()),
('Audio & Video', 'Audio and video equipment', 'https://example.com/audio-video.jpg', 1, true, NOW(), NOW()),
('Gaming', 'Gaming consoles and accessories', 'https://example.com/gaming.jpg', 1, true, NOW(), NOW());

-- Insert Clothing subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Men''s Clothing', 'Men''s fashion and apparel', 'https://example.com/mens-clothing.jpg', 2, true, NOW(), NOW()),
('Women''s Clothing', 'Women''s fashion and apparel', 'https://example.com/womens-clothing.jpg', 2, true, NOW(), NOW()),
('Kids'' Clothing', 'Children''s fashion and apparel', 'https://example.com/kids-clothing.jpg', 2, true, NOW(), NOW()),
('Accessories', 'Fashion accessories', 'https://example.com/accessories.jpg', 2, true, NOW(), NOW());

-- Insert Home & Garden subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Furniture', 'Home furniture and decor', 'https://example.com/furniture.jpg', 3, true, NOW(), NOW()),
('Kitchen & Dining', 'Kitchen appliances and dining items', 'https://example.com/kitchen.jpg', 3, true, NOW(), NOW()),
('Garden Tools', 'Garden and outdoor tools', 'https://example.com/garden-tools.jpg', 3, true, NOW(), NOW()),
('Lighting', 'Home lighting solutions', 'https://example.com/lighting.jpg', 3, true, NOW(), NOW());

-- Insert Sports & Outdoors subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Fitness', 'Fitness equipment and accessories', 'https://example.com/fitness.jpg', 4, true, NOW(), NOW()),
('Outdoor Gear', 'Camping and outdoor equipment', 'https://example.com/outdoor-gear.jpg', 4, true, NOW(), NOW()),
('Team Sports', 'Team sports equipment', 'https://example.com/team-sports.jpg', 4, true, NOW(), NOW()),
('Water Sports', 'Water sports equipment', 'https://example.com/water-sports.jpg', 4, true, NOW(), NOW());

-- Insert third-level categories (sub-subcategories)
-- Smartphones subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('iPhone', 'Apple smartphones', 'https://example.com/iphone.jpg', 5, true, NOW(), NOW()),
('Samsung Galaxy', 'Samsung smartphones', 'https://example.com/samsung-galaxy.jpg', 5, true, NOW(), NOW()),
('Google Pixel', 'Google smartphones', 'https://example.com/google-pixel.jpg', 5, true, NOW(), NOW()),
('OnePlus', 'OnePlus smartphones', 'https://example.com/oneplus.jpg', 5, true, NOW(), NOW());

-- Laptops subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('MacBook', 'Apple laptops', 'https://example.com/macbook.jpg', 6, true, NOW(), NOW()),
('Windows Laptops', 'Windows-based laptops', 'https://example.com/windows-laptops.jpg', 6, true, NOW(), NOW()),
('Gaming Laptops', 'High-performance gaming laptops', 'https://example.com/gaming-laptops.jpg', 6, true, NOW(), NOW()),
('Chromebooks', 'Chrome OS laptops', 'https://example.com/chromebooks.jpg', 6, true, NOW(), NOW());

-- Men's Clothing subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Shirts', 'Men''s shirts and tops', 'https://example.com/mens-shirts.jpg', 9, true, NOW(), NOW()),
('Pants', 'Men''s pants and trousers', 'https://example.com/mens-pants.jpg', 9, true, NOW(), NOW()),
('Shoes', 'Men''s footwear', 'https://example.com/mens-shoes.jpg', 9, true, NOW(), NOW()),
('Jackets', 'Men''s outerwear', 'https://example.com/mens-jackets.jpg', 9, true, NOW(), NOW());

-- Women's Clothing subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Dresses', 'Women''s dresses', 'https://example.com/womens-dresses.jpg', 10, true, NOW(), NOW()),
('Tops', 'Women''s tops and blouses', 'https://example.com/womens-tops.jpg', 10, true, NOW(), NOW()),
('Bottoms', 'Women''s pants and skirts', 'https://example.com/womens-bottoms.jpg', 10, true, NOW(), NOW()),
('Shoes', 'Women''s footwear', 'https://example.com/womens-shoes.jpg', 10, true, NOW(), NOW());

-- Furniture subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Living Room', 'Living room furniture', 'https://example.com/living-room.jpg', 13, true, NOW(), NOW()),
('Bedroom', 'Bedroom furniture', 'https://example.com/bedroom.jpg', 13, true, NOW(), NOW()),
('Dining Room', 'Dining room furniture', 'https://example.com/dining-room.jpg', 13, true, NOW(), NOW()),
('Office', 'Office furniture', 'https://example.com/office.jpg', 13, true, NOW(), NOW());

-- Fitness subcategories
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Cardio Equipment', 'Treadmills, bikes, and cardio machines', 'https://example.com/cardio.jpg', 17, true, NOW(), NOW()),
('Strength Training', 'Weights and strength training equipment', 'https://example.com/strength.jpg', 17, true, NOW(), NOW()),
('Yoga & Pilates', 'Yoga mats and Pilates equipment', 'https://example.com/yoga.jpg', 17, true, NOW(), NOW()),
('Accessories', 'Fitness accessories and supplements', 'https://example.com/fitness-accessories.jpg', 17, true, NOW(), NOW());

-- Create some inactive categories for testing soft delete
INSERT INTO categories (name, description, image_url, parent_id, is_active, created_at, updated_at) VALUES
('Discontinued Electronics', 'Old and discontinued electronic items', 'https://example.com/discontinued.jpg', 1, false, NOW(), NOW()),
('Seasonal Clothing', 'Seasonal and limited-time clothing', 'https://example.com/seasonal.jpg', 2, false, NOW(), NOW());

-- Verify the data
SELECT 
    c.id,
    c.name,
    c.description,
    c.parent_id,
    p.name as parent_name,
    c.is_active,
    c.created_at
FROM categories c
LEFT JOIN categories p ON c.parent_id = p.id
ORDER BY c.parent_id, c.name;
