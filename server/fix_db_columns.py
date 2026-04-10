import mysql.connector
import os

from db import DB_CONFIG

def migrate():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()

        print("Checking tbl_commission for delivery_commission column...")
        cursor.execute("SHOW COLUMNS FROM tbl_commission LIKE 'delivery_commission'")
        result = cursor.fetchone()
        
        if not result:
            print("Adding delivery_commission column to tbl_commission...")
            cursor.execute("ALTER TABLE tbl_commission ADD COLUMN delivery_commission DECIMAL(10, 2) DEFAULT 0.00")
            print("Column added successfully.")
        else:
            print("Column delivery_commission already exists.")

        # Also double check tbl_delivery for delivery_address just in case
        cursor.execute("SHOW COLUMNS FROM tbl_delivery LIKE 'delivery_address'")
        result = cursor.fetchone()
        if not result:
            print("Adding delivery_address column to tbl_delivery...")
            cursor.execute("ALTER TABLE tbl_delivery ADD COLUMN delivery_address TEXT")
            print("Column added successfully.")

        conn.commit()
        cursor.close()
        conn.close()
        print("Migration completed.")
    except Exception as e:
        print(f"Migration error: {e}")

if __name__ == "__main__":
    migrate()
