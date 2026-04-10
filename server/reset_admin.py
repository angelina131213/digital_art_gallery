from werkzeug.security import generate_password_hash
from db import get_db_connection
import mysql.connector

def reset_admin():
    email = 'admin@gallery.com'
    password = 'admin123'
    hashed_password = generate_password_hash(password)
    
    conn = get_db_connection()
    if not conn:
        print("Database connection failed")
        return
    
    cursor = conn.cursor()
    try:
        # Check if exists
        cursor.execute("SELECT user_id FROM tbl_user WHERE email = %s", (email,))
        user = cursor.fetchone()
        
        if user:
            print(f"Updating password for {email}...")
            cursor.execute("UPDATE tbl_user SET password = %s, user_type = 'admin' WHERE email = %s", (hashed_password, email))
        else:
            print(f"Creating new admin user {email}...")
            cursor.execute("""
                INSERT INTO tbl_user (name, email, password, phone, user_type) 
                VALUES (%s, %s, %s, %s, %s)
            """, ('System Admin', email, hashed_password, '0000000000', 'admin'))
        
        conn.commit()
        print("Admin password reset successfully to: admin123")
    except mysql.connector.Error as err:
        print(f"Error: {err}")
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    reset_admin()
