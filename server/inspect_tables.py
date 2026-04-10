import mysql.connector
from db import get_db_connection

def inspect():
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database.")
        return

    cursor = conn.cursor()
    
    # Get all tables
    cursor.execute("SHOW TABLES")
    tables = cursor.fetchall()
    
    print(f"Found {len(tables)} tables:")
    for (table_name,) in tables:
        print(f"\n=== Table: {table_name} ===")
        
        # Get schema
        cursor.execute(f"DESCRIBE {table_name}")
        columns = cursor.fetchall()
        print("Schema:")
        for col in columns:
            print(f"  {col[0]} ({col[1]})")
            
        # Get first 5 rows
        cursor.execute(f"SELECT * FROM {table_name} LIMIT 5")
        rows = cursor.fetchall()
        print("Data (first 5 rows):")
        if not rows:
            print("  (Empty)")
        else:
            for row in rows:
                print(f"  {row}")

    cursor.close()
    conn.close()

if __name__ == "__main__":
    inspect()
