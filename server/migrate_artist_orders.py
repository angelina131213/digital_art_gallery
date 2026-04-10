from db import get_db_connection

conn = get_db_connection()
cursor = conn.cursor()

# Create artist orders table
cursor.execute("""
CREATE TABLE IF NOT EXISTS tbl_artist_order (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    payment_id INT NOT NULL,
    painting_id INT NOT NULL,
    artist_id INT NOT NULL,
    customer_id INT NOT NULL,
    delivery_address TEXT NOT NULL,
    order_status ENUM('pending', 'accepted', 'shipped', 'delivered') DEFAULT 'pending',
    courier_name VARCHAR(100) DEFAULT NULL,
    tracking_number VARCHAR(200) DEFAULT NULL,
    shipment_proof VARCHAR(500) DEFAULT NULL,
    shipped_date DATETIME DEFAULT NULL,
    delivered_date DATETIME DEFAULT NULL,
    amount DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (painting_id) REFERENCES tbl_painting(painting_id),
    FOREIGN KEY (artist_id) REFERENCES tbl_user(user_id),
    FOREIGN KEY (customer_id) REFERENCES tbl_user(user_id)
)
""")

conn.commit()
cursor.close()
conn.close()
print("Migration successful: tbl_artist_order created!")
