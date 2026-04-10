
import db
try:
    conn = db.get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT painting_id, title, status, category_id, subcategory_id FROM tbl_painting WHERE title LIKE '%seashells%'")
    rows = cursor.fetchall()
    for row in rows:
        print(f"ID: {row['painting_id']}, Title: {row['title']}, Status: '{row['status']}', Cat: {row['category_id']}, Sub: {row['subcategory_id']}")

except Exception as e:
    print("Error:", e)
