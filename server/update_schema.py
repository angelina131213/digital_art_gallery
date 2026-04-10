"""
Update the database schema to add new delivery status options
"""
from db import get_db_connection

def update_schema():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # Update the status ENUM to include new values
        print("Updating tbl_delivery status ENUM...")
        cursor.execute("""
            ALTER TABLE tbl_delivery 
            MODIFY COLUMN status ENUM('processing', 'shipping', 'shipped', 'out_for_delivery', 'delivered') DEFAULT 'processing'
        """)

        # Add partner_id, estimated_date, and delivery_address columns
        print("Checking and adding columns to tbl_delivery...")
        cursor.execute("DESCRIBE tbl_delivery")
        columns = [row[0] for row in cursor.fetchall()]
        
        if 'partner_id' not in columns:
            cursor.execute("ALTER TABLE tbl_delivery ADD COLUMN partner_id INT")
            print("Added partner_id column")
        else:
            print("partner_id column already exists.")

        if 'estimated_date' not in columns:
            cursor.execute("ALTER TABLE tbl_delivery ADD COLUMN estimated_date DATE")
            print("Added estimated_date column")
        else:
            print("estimated_date column already exists.")

        if 'delivery_address' not in columns:
            cursor.execute("ALTER TABLE tbl_delivery ADD COLUMN delivery_address TEXT")
            print("Added delivery_address column")
        else:
            print("delivery_address column already exists.")
        
        # Ensure user_type includes delivery
        print("Ensuring tbl_user includes delivery type...")
        cursor.execute("""
            ALTER TABLE tbl_user 
            MODIFY COLUMN user_type ENUM('customer', 'artist', 'admin', 'delivery') NOT NULL
        """)
        
        conn.commit()
        print("Schema updated successfully!")
        
    except Exception as e:
        print(f"Error: {e}")
        conn.rollback()
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    update_schema()
