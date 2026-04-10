import csv
import json
from db import get_db_connection
from datetime import datetime

def export_users():
    """Export all users from the database to CSV and JSON files"""
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database")
        return
    
    try:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT user_id, name, email, phone, user_type, bio, 
                   profile_image, status, created_at 
            FROM tbl_user
            ORDER BY user_id
        """)
        users = cursor.fetchall()
        
        if not users:
            print("No users found in database")
            return
        
        # Convert datetime objects to strings for JSON serialization
        for user in users:
            if user.get('created_at'):
                user['created_at'] = user['created_at'].strftime('%Y-%m-%d %H:%M:%S')
        
        # Export to CSV
        csv_filename = f'users_export_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
        with open(csv_filename, 'w', newline='', encoding='utf-8') as csvfile:
            if users:
                fieldnames = users[0].keys()
                writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(users)
        
        # Export to JSON
        json_filename = f'users_export_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
        with open(json_filename, 'w', encoding='utf-8') as jsonfile:
            json.dump(users, jsonfile, indent=2, ensure_ascii=False)
        
        print(f"✅ Successfully exported {len(users)} users!")
        print(f"📄 CSV file: {csv_filename}")
        print(f"📄 JSON file: {json_filename}")
        print("\nUser Summary:")
        print("-" * 60)
        
        for user in users:
            print(f"ID: {user['user_id']} | {user['name']} | {user['email']} | Type: {user['user_type']}")
        
    except Exception as e:
        print(f"Error exporting users: {e}")
    finally:
        cursor.close()
        conn.close()

if __name__ == '__main__':
    export_users()
