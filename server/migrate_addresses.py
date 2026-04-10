from db import get_db_connection

conn = get_db_connection()
cursor = conn.cursor()

# Add address fields to tbl_user (for artist pickup address)
address_columns = [
    ("address", "TEXT DEFAULT NULL"),
    ("city", "VARCHAR(100) DEFAULT NULL"),
    ("state", "VARCHAR(100) DEFAULT NULL"),
    ("pincode", "VARCHAR(10) DEFAULT NULL"),
]

for col_name, col_def in address_columns:
    try:
        cursor.execute(f"ALTER TABLE tbl_user ADD COLUMN {col_name} {col_def}")
        print(f"  Added tbl_user.{col_name}")
    except Exception as e:
        if "Duplicate column" in str(e):
            print(f"  tbl_user.{col_name} already exists")
        else:
            print(f"  Error adding tbl_user.{col_name}: {e}")

# Add pickup/delivery detail fields to tbl_artist_order
order_columns = [
    ("pickup_address", "TEXT DEFAULT NULL"),
    ("pickup_city", "VARCHAR(100) DEFAULT NULL"),
    ("pickup_state", "VARCHAR(100) DEFAULT NULL"),
    ("pickup_pincode", "VARCHAR(10) DEFAULT NULL"),
    ("delivery_city", "VARCHAR(100) DEFAULT NULL"),
    ("delivery_state", "VARCHAR(100) DEFAULT NULL"),
    ("delivery_pincode", "VARCHAR(10) DEFAULT NULL"),
]

for col_name, col_def in order_columns:
    try:
        cursor.execute(f"ALTER TABLE tbl_artist_order ADD COLUMN {col_name} {col_def}")
        print(f"  Added tbl_artist_order.{col_name}")
    except Exception as e:
        if "Duplicate column" in str(e):
            print(f"  tbl_artist_order.{col_name} already exists")
        else:
            print(f"  Error adding tbl_artist_order.{col_name}: {e}")

conn.commit()
cursor.close()
conn.close()
print("\nMigration complete!")
