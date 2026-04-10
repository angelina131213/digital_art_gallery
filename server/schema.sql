CREATE DATABASE IF NOT EXISTS art_gallery;
USE art_gallery;

CREATE TABLE IF NOT EXISTS tbl_user (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    user_type ENUM('customer', 'artist', 'admin') NOT NULL,
    bio TEXT,
    profile_image VARCHAR(500),
    status ENUM('active', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tbl_category (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(50) NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS tbl_subcategory (
    subcategory_id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT,
    subcategory_name VARCHAR(50) NOT NULL,
    FOREIGN KEY (category_id) REFERENCES tbl_category(category_id)
);

CREATE TABLE IF NOT EXISTS tbl_painting (
    painting_id INT AUTO_INCREMENT PRIMARY KEY,
    artist_id INT,
    category_id INT,
    subcategory_id INT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    extras JSON,
    image_url VARCHAR(500),
    status ENUM('pending', 'approved', 'rejected', 'sold') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (artist_id) REFERENCES tbl_user(user_id),
    FOREIGN KEY (category_id) REFERENCES tbl_category(category_id),
    FOREIGN KEY (subcategory_id) REFERENCES tbl_subcategory(subcategory_id)
);

CREATE TABLE IF NOT EXISTS tbl_cart_master (
    cart_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    status ENUM('active', 'ordered') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES tbl_user(user_id)
);

CREATE TABLE IF NOT EXISTS tbl_cart_child (
    child_id INT AUTO_INCREMENT PRIMARY KEY,
    cart_id INT,
    painting_id INT,
    price DECIMAL(10, 2),
    FOREIGN KEY (cart_id) REFERENCES tbl_cart_master(cart_id),
    FOREIGN KEY (painting_id) REFERENCES tbl_painting(painting_id)
);

CREATE TABLE IF NOT EXISTS tbl_payment (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    cart_id INT,
    user_id INT,
    amount DECIMAL(10, 2),
    payment_method VARCHAR(50) DEFAULT 'Card',
    payment_status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cart_id) REFERENCES tbl_cart_master(cart_id),
    FOREIGN KEY (user_id) REFERENCES tbl_user(user_id)
);

CREATE TABLE IF NOT EXISTS tbl_delivery (
    delivery_id INT AUTO_INCREMENT PRIMARY KEY,
    payment_id INT,
    partner_id INT,
    estimated_date DATE,
    status ENUM('processing', 'shipping', 'shipped', 'out_for_delivery', 'delivered') DEFAULT 'processing',
    courier_details VARCHAR(255),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (payment_id) REFERENCES tbl_payment(payment_id),
    FOREIGN KEY (partner_id) REFERENCES tbl_user(user_id)
);

CREATE TABLE IF NOT EXISTS tbl_commission (
    commission_id INT AUTO_INCREMENT PRIMARY KEY,
    payment_id INT,
    painting_id INT,
    admin_commission DECIMAL(10, 2),
    artist_earnings DECIMAL(10, 2),
    FOREIGN KEY (payment_id) REFERENCES tbl_payment(payment_id),
    FOREIGN KEY (painting_id) REFERENCES tbl_painting(painting_id)
);

CREATE TABLE IF NOT EXISTS tbl_feedback (
    feedback_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    painting_id INT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES tbl_user(user_id),
    FOREIGN KEY (painting_id) REFERENCES tbl_painting(painting_id)
);

-- Insert a default Admin
INSERT INTO tbl_user (name, email, password, phone, user_type) 
VALUES ('System Admin', 'admin@gallery.com', 'scrypt:32768:8:1$TargetPasswordHashNeedsToBeHereButUseAppToRegister', '0000000000', 'admin');

-- Seed Categories
INSERT INTO tbl_category (category_name, description) VALUES 
('Modern Art', 'Artworks produced during the period extending roughly from the 1860s to the 1970s.'),
('Abstract', 'Art that does not attempt to represent external reality.'),
('Nature', 'Artworks depicting the natural world.'),
('Portrait', 'Artistic representation of a person.')
ON DUPLICATE KEY UPDATE category_name=category_name;

-- Seed Subcategories
-- Modern Art
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Contemporary' FROM tbl_category WHERE category_name = 'Modern Art' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Contemporary');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Pop Art' FROM tbl_category WHERE category_name = 'Modern Art' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Pop Art');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Minimalism' FROM tbl_category WHERE category_name = 'Modern Art' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Minimalism');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Cubism' FROM tbl_category WHERE category_name = 'Modern Art' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Cubism');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Surreal Modern' FROM tbl_category WHERE category_name = 'Modern Art' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Surreal Modern');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Expressionism' FROM tbl_category WHERE category_name = 'Modern Art' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Expressionism');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Geometric Modern' FROM tbl_category WHERE category_name = 'Modern Art' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Geometric Modern');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Street Style Modern' FROM tbl_category WHERE category_name = 'Modern Art' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Street Style Modern');

-- Abstract
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Geometric Abstract' FROM tbl_category WHERE category_name = 'Abstract' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Geometric Abstract');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Color Field' FROM tbl_category WHERE category_name = 'Abstract' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Color Field');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Abstract Expressionism' FROM tbl_category WHERE category_name = 'Abstract' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Abstract Expressionism');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Minimal Abstract' FROM tbl_category WHERE category_name = 'Abstract' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Minimal Abstract');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Fluid / Pour Art' FROM tbl_category WHERE category_name = 'Abstract' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Fluid / Pour Art');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Textured Abstract' FROM tbl_category WHERE category_name = 'Abstract' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Textured Abstract');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Black & White Abstract' FROM tbl_category WHERE category_name = 'Abstract' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Black & White Abstract');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Mixed Media Abstract' FROM tbl_category WHERE category_name = 'Abstract' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Mixed Media Abstract');

-- Nature
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Landscapes' FROM tbl_category WHERE category_name = 'Nature' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Landscapes');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Mountains & Valleys' FROM tbl_category WHERE category_name = 'Nature' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Mountains & Valleys');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Forest & Trees' FROM tbl_category WHERE category_name = 'Nature' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Forest & Trees');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Seascapes / Ocean' FROM tbl_category WHERE category_name = 'Nature' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Seascapes / Ocean');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Flowers & Botanicals' FROM tbl_category WHERE category_name = 'Nature' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Flowers & Botanicals');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Wildlife' FROM tbl_category WHERE category_name = 'Nature' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Wildlife');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Sunrise & Sunset' FROM tbl_category WHERE category_name = 'Nature' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Sunrise & Sunset');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Seasonal Nature (Rain/Snow/Spring)' FROM tbl_category WHERE category_name = 'Nature' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Seasonal Nature (Rain/Snow/Spring)');

-- Portrait
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Classic Portrait' FROM tbl_category WHERE category_name = 'Portrait' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Classic Portrait');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Modern Portrait' FROM tbl_category WHERE category_name = 'Portrait' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Modern Portrait');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Realistic Portrait' FROM tbl_category WHERE category_name = 'Portrait' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Realistic Portrait');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Sketch / Pencil Portrait' FROM tbl_category WHERE category_name = 'Portrait' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Sketch / Pencil Portrait');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Black & White Portrait' FROM tbl_category WHERE category_name = 'Portrait' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Black & White Portrait');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Character Portrait' FROM tbl_category WHERE category_name = 'Portrait' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Character Portrait');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Cultural / Traditional Portrait' FROM tbl_category WHERE category_name = 'Portrait' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Cultural / Traditional Portrait');
INSERT INTO tbl_subcategory (category_id, subcategory_name) SELECT category_id, 'Celebrity Style Portrait' FROM tbl_category WHERE category_name = 'Portrait' AND NOT EXISTS (SELECT 1 FROM tbl_subcategory s WHERE s.category_id = tbl_category.category_id AND s.subcategory_name = 'Celebrity Style Portrait');
