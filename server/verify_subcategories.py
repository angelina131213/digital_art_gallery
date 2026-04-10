import mysql.connector
from db import get_db_connection

def verify():
    print("Verifying subcategories...")
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database.")
        return

    try:
        cursor = conn.cursor(dictionary=True)
        query = """
            SELECT c.category_name, s.subcategory_name
            FROM tbl_category c
            LEFT JOIN tbl_subcategory s ON c.category_id = s.category_id
            ORDER BY c.category_name, s.subcategory_name
        """
        cursor.execute(query)
        rows = cursor.fetchall()
        
        if not rows:
            print("No categories or subcategories found.")
            return

        current_cat = None
        for row in rows:
            if row['category_name'] != current_cat:
                print(f"\n[{row['category_name']}]")
                current_cat = row['category_name']
            
            sub = row['subcategory_name']
            if sub:
                print(f"  - {sub}")
            else:
                print("  (No subcategories)")
                
    except mysql.connector.Error as err:
        print(f"Database error: {err}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()
            print("\nVerification complete.")

if __name__ == "__main__":
    verify()
