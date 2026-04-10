"""
Migration script: Creates tbl_material and seeds initial materials.
Run once: python create_tbl_material.py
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
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS tbl_material (
                material_id INT AUTO_INCREMENT PRIMARY KEY,
                material_name VARCHAR(100) NOT NULL UNIQUE
            )
        """)

        initial = [
            'Oil on Canvas', 'Acrylic on Canvas', 'Watercolor on Paper',
            'Charcoal on Paper', 'Digital Art', 'Mixed Media',
            'Gouache', 'Ink on Paper', 'Pastels'
        ]
        for m in initial:
            cursor.execute(
                "INSERT IGNORE INTO tbl_material (material_name) VALUES (%s)", (m,)
            )
        conn.commit()
        print("tbl_material created and seeded successfully.")
    except Exception as e:
        print(f"Error: {e}")
        conn.rollback()
    finally:
        cursor.close()
        conn.close()

if __name__ == '__main__':
    migrate()
