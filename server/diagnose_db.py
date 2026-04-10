import mysql.connector
from mysql.connector import Error

users = ['root', 'admin', 'hp', 'HP']
passwords = ['', 'root', 'password', '1234', '0000', 'admin']
hosts = ['::1', 'localhost', '127.0.0.1']

print("Diagnosis Start")
for h in hosts:
    for u in users:
        for p in passwords:
            try:
                conn = mysql.connector.connect(host=h, user=u, password=p)
                if conn.is_connected():
                    print(f"FOUND: Host={h} User={u} Pass={p}")
                    conn.close()
                    exit(0)
            except Error:
                pass
print("Diagnosis Complete - No match found")
