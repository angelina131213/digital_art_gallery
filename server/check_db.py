from db import get_db_connection
import json

conn = get_db_connection()
cursor = conn.cursor(dictionary=True)
cursor.execute("DESCRIBE tbl_painting")
columns = cursor.fetchall()
print(json.dumps(columns, indent=2))
cursor.execute("DESCRIBE tbl_user")
users = cursor.fetchall()
print(json.dumps(users, indent=2))
cursor.close()
conn.close()
