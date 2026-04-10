import mysql.connector
import os
from dotenv import load_dotenv

# Load environment variables
if os.path.exists('server/.env'):
    load_dotenv('server/.env')
else:
    load_dotenv()

# Try to connect
try:
    conn = mysql.connector.connect(
        host=os.getenv('DB_HOST', '127.0.0.1'),
        port=int(os.getenv('DB_PORT', '3306')),
        user=os.getenv('DB_USER', 'root'),
        password=os.getenv('DB_PASSWORD', ''),
        database=os.getenv('DB_NAME', 'art_gallery')
    )
    print("✓ SUCCESS: Connected to MySQL database")
    print(f"  Host: {os.getenv('DB_HOST')}")
    print(f"  User: {os.getenv('DB_USER')}")
    print(f"  Database: {os.getenv('DB_NAME')}")
    cursor = conn.cursor()
    cursor.execute("SELECT VERSION()")
    version = cursor.fetchone()
    print(f"  MySQL Version: {version[0]}")
    cursor.close()
    conn.close()
except Exception as e:
    print(f"✗ ERROR: {e}")
    print("\nTrying without database...")
    try:
        conn = mysql.connector.connect(
            host=os.getenv('DB_HOST', '127.0.0.1'),
            port=int(os.getenv('DB_PORT', '3306')),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', '')
        )
        print("✓ Connected to MySQL server (but database doesn't exist yet)")
        conn.close()
    except Exception as e2:
        print(f"✗ Cannot connect to MySQL: {e2}")
