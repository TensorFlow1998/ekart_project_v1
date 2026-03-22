-- Seed products for demo
INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at) 
VALUES 
('MacBook Pro M3', 'Apple M3 Pro chip with 12-core CPU, 18-core GPU, 18GB memory', 199999.00, 15, 'Electronics', 'macbook.jpg', NOW(), NOW()),
('iPhone 15 Pro Max', 'Titanium, A17 Pro chip, 48MP main camera, 5x telephoto', 159900.00, 25, 'Electronics', 'iphone.jpg', NOW(), NOW()),
('Sony WH-1000XM5', 'Industry Leading Noise Canceling Wireless Headphones', 29990.00, 40, 'Electronics', 'sony_headphones.jpg', NOW(), NOW()),
('Nike Air Max 270', 'Men''s running shoes, comfortable and stylish', 12995.00, 100, 'Clothing', 'nike_shoes.jpg', NOW(), NOW()),
('Levi''s 511 Slim Fit', 'Classic slim fit straight leg denim jeans', 2599.00, 200, 'Clothing', 'levis.jpg', NOW(), NOW()),
('The Alchemist', 'A story about following your dreams by Paulo Coelho', 299.00, 150, 'Books', 'alchemist.jpg', NOW(), NOW()),
('Atomic Habits', 'An Easy & Proven Way to Build Good Habits & Break Bad Ones', 499.00, 300, 'Books', 'atomic_habits.jpg', NOW(), NOW()),
('Philips Air Fryer XL', 'Healthy cooking with 90% less fat, 1.2Kg capacity', 9999.00, 60, 'Home', 'air_fryer.jpg', NOW(), NOW()),
('Dumbbell Set 20KG', 'Adjustable cast iron dumbbell set for home workout', 3499.00, 80, 'Sports', 'dumbbell.jpg', NOW(), NOW()),
('Adidas FIFA World Cup Ball', 'Official match ball replica, seamless construction', 2999.00, 120, 'Sports', 'football.jpg', NOW(), NOW())
ON CONFLICT (name) DO NOTHING;
