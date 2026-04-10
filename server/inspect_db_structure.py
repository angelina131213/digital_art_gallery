from db import get_db_connection

def inspect_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    with open('db_inspection.txt', 'w') as f:
        tables = ['tbl_painting', 'tbl_painting_size', 'tbl_delivery', 'tbl_payment']
        for table in tables:
            f.write(f"\nStructure of {table}:\n")
            try:
                cursor.execute(f"DESCRIBE {table}")
                for row in cursor.fetchall():
                    f.write(str(row) + "\n")
            except Exception as e:
                f.write(f"Error inspecting {table}: {e}\n")
            
    cursor.close()
    conn.close()

if __name__ == "__main__":
    inspect_db()
