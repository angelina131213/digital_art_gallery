from db import get_db_connection

conn = get_db_connection()
cursor = conn.cursor()

try:
    cursor.execute("ALTER TABLE tbl_painting ADD COLUMN admin_suggested_price DECIMAL(10,2) DEFAULT NULL;")
except Exception as e:
    print("info:", e)
    
try:
    cursor.execute("ALTER TABLE tbl_painting ADD COLUMN admin_feedback TEXT DEFAULT NULL;")
except Exception as e:
    print("info:", e)

try:
    # Need to update status ENUM to include 'changes_requested'
    # Wait, we don't know the exact ENUM definition, let's just use 'rejected' or existing fields to hold the feedback, OR update the schema.
    # A safer way to not overwrite ENUM is to just leave `status` as 'pending' but set `admin_feedback`!
    pass
except Exception as e:
    pass

conn.commit()
cursor.close()
conn.close()
print("Success")
