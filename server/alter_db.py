import mysql.connector
from db import get_db_connection

conn = get_db_connection()
cursor = conn.cursor()
try:
    cursor.execute("ALTER TABLE tbl_painting ADD COLUMN extras JSON")
    conn.commit()
    print("Column 'extras' added successfully.")
except Exception as e:
    print(f"Error: {e}")
finally:
    cursor.close()
    conn.close()
