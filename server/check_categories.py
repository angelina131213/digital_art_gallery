from db import get_db_connection

conn = get_db_connection()
cursor = conn.cursor(dictionary=True)
cursor.execute('SELECT * FROM tbl_category')
categories = cursor.fetchall()

print("Current Categories:")
for cat in categories:
    print(f"{cat['category_id']}: {cat['category_name']}")

conn.close()
