"""
Migration script: Creates tbl_price_range and tbl_settings.
Run once: python create_tbl_settings.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from db import get_db_connection

def migrate():
    conn = get_db_connection()
    if not conn:
        print("DB connection failed"); return

    cursor = conn.cursor()
    try:
        # Table for predefined price ranges in gallery
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS tbl_price_range (
                range_id INT AUTO_INCREMENT PRIMARY KEY,
                label VARCHAR(100) NOT NULL,
                min_price DECIMAL(10, 2) DEFAULT 0,
                max_price DECIMAL(10, 2) DEFAULT 9999999.99
            )
        """)

        # Table for generic system settings
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS tbl_settings (
                setting_key VARCHAR(100) PRIMARY KEY,
                setting_value TEXT,
                description TEXT
            )
        """)

        # Seed initial price ranges
        initial_ranges = [
            ('Under ₹5,000', 0, 5000),
            ('₹5,000 - ₹15,000', 5000, 15000),
            ('₹15,000 - ₹30,000', 15000, 30000),
            ('Above ₹30,000', 30000, 9999999)
        ]
        
        cursor.execute("SELECT COUNT(*) FROM tbl_price_range")
        if cursor.fetchone()[0] == 0:
            for label, min_p, max_p in initial_ranges:
                cursor.execute(
                    "INSERT INTO tbl_price_range (label, min_price, max_price) VALUES (%s, %s, %s)",
                    (label, min_p, max_p)
                )

        conn.commit()
        print("Settings tables created and seeded successfully.")
    except Exception as e:
        print(f"Error: {e}")
        conn.rollback()
    finally:
        cursor.close()
        conn.close()

if __name__ == '__main__':
    migrate()
