from db import get_db_connection

def add_new_categories():
    conn = get_db_connection()
    if not conn:
        print("Database connection failed")
        return
    
    cursor = conn.cursor()
    try:
        # Add "Customize" category
        cursor.execute("""
            INSERT INTO tbl_category (category_name, description) 
            VALUES (%s, %s)
            ON DUPLICATE KEY UPDATE category_name=category_name
        """, ('Customize', 'Custom artwork tailored to your specific vision and requirements'))
        
        # Add "Other" category
        cursor.execute("""
            INSERT INTO tbl_category (category_name, description) 
            VALUES (%s, %s)
            ON DUPLICATE KEY UPDATE category_name=category_name
        """, ('Other', 'Unique styles and unconventional art forms'))
        
        conn.commit()
        print("✓ Successfully added 'Customize' and 'Other' categories")
        
        # Display all categories
        cursor.execute("SELECT * FROM tbl_category")
        categories = cursor.fetchall()
        print("\nAll Categories:")
        for cat in categories:
            print(f"  {cat[0]}: {cat[1]}")
            
    except Exception as err:
        print(f"Error: {err}")
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    add_new_categories()
