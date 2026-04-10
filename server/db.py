import mysql.connector
from mysql.connector import Error

import os
from dotenv import load_dotenv

load_dotenv()  # Load environment variables from .env file

# Default configuration - Change these to match your local setup!
DB_CONFIG = {
    'host': os.getenv('DB_HOST', '127.0.0.1'),
    'user': os.getenv('DB_USER', 'root'), 
    'password': os.getenv('DB_PASSWORD', ''),  # Set your MySQL password here
    'database': os.getenv('DB_NAME', 'art_gallery')
}

def get_db_connection():
    """Establishes and returns a connection to the database."""
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

def init_db():
    """Initializes the database using the schema.sql file (optional utility)."""
    conn = get_db_connection()
    if conn is None:
        # Try connecting without database to create it
        temp_config = DB_CONFIG.copy()
        del temp_config['database']
        try:
            conn = mysql.connector.connect(**temp_config)
            cursor = conn.cursor()
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_CONFIG['database']}")
            print("Database created or already exists.")
            conn.close()
            conn = get_db_connection()
        except Error as e:
            print(f"Critical Error: {e}")
            return
            
    if conn:
        cursor = conn.cursor()
        try:
            with open('schema.sql', 'r') as f:
                schema = f.read()
                # Execute each statement
                statements = schema.split(';')
                for statement in statements:
                    if statement.strip():
                        cursor.execute(statement)
            conn.commit()
            print("Database initialized successfully.")
        except Exception as e:
            print(f"Error initializing database: {e}")
        finally:
            cursor.close()
            conn.close()

if __name__ == '__main__':
    init_db()
