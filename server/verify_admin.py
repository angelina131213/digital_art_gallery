from werkzeug.security import check_password_hash
from db import get_db_connection

def verify_admin():
    email = 'admin@gallery.com'
    password = 'admin123'
    
    conn = get_db_connection()
    if not conn:
        print("Database connection failed")
        return
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM tbl_user WHERE email = %s", (email,))
        user = cursor.fetchone()
        
        if user:
            print(f"✓ User found:")
            print(f"  - User ID: {user['user_id']}")
            print(f"  - Name: {user['name']}")
            print(f"  - Email: {user['email']}")
            print(f"  - User Type: {user['user_type']}")
            print(f"  - Status: {user.get('status', 'N/A')}")
            print(f"  - Password Hash: {user['password'][:50]}...")
            
            # Test password verification
            if check_password_hash(user['password'], password):
                print(f"\n✓ Password verification: SUCCESS")
                print(f"  The password 'admin123' is correct!")
            else:
                print(f"\n✗ Password verification: FAILED")
                print(f"  The password 'admin123' does not match the hash")
        else:
            print(f"✗ No user found with email: {email}")
    except Exception as err:
        print(f"Error: {err}")
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    verify_admin()
