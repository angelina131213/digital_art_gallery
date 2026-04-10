from db import get_db_connection
import mysql.connector

def seed():
    print("Connecting to database...")
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database.")
        return

    cursor = conn.cursor()
    
    print("Reading schema.sql...")
    with open('schema.sql', 'r') as f:
        schema = f.read()

    print("Executing schema...")
    # executing with multi=True to handle multiple statements
    try:
        for result in cursor.execute(schema, multi=True):
            if result.with_rows:
                result.fetchall()
        conn.commit()
        print("Schema executed successfully.")
    except Exception as e:
        print(f"Error executing schema: {e}")
    finally:
        cursor.close()
        conn.close()

if __name__ == '__main__':
    seed()
