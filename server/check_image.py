from db import get_db_connection

def check_image_url():
    conn = get_db_connection()
    if conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT title, image_url FROM tbl_painting WHERE title LIKE '%seashells%'")
        painting = cursor.fetchone()
        if painting:
            print(f"Title: {painting['title']}")
            print(f"Image URL: {painting['image_url']}")
        else:
            print("Painting not found.")
        conn.close()

if __name__ == "__main__":
    check_image_url()
