import mysql.connector
from db import get_db_connection

def remove_dummy_data():
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database")
        return

    cursor = conn.cursor()
    
    dummy_emails = [
        'emily.chen@artgallery.com',
        'marcus.t@artgallery.com',
        'sofia.r@artgallery.com',
        'david.park@artgallery.com',
        'aisha.patel@artgallery.com'
    ]
    
    try:
        # Get user_ids for these emails
        format_strings = ','.join(['%s'] * len(dummy_emails))
        cursor.execute(f"SELECT user_id, name FROM tbl_user WHERE email IN ({format_strings})", tuple(dummy_emails))
        users = cursor.fetchall()
        
        if not users:
            print("No dummy users found to remove.")
            return

        user_ids = [u[0] for u in users]
        user_ids_tuple = tuple(user_ids)
        
        print(f"Found {len(users)} dummy users to remove: {[u[1] for u in users]}")
        
        # 1. Get painting_ids for these artists
        if len(user_ids) == 1:
            cursor.execute("SELECT painting_id FROM tbl_painting WHERE artist_id = %s", (user_ids[0],))
        else:
            cursor.execute(f"SELECT painting_id FROM tbl_painting WHERE artist_id IN {user_ids_tuple}")
            
        paintings = cursor.fetchall()
        painting_ids = [p[0] for p in paintings]
        
        if painting_ids:
            painting_ids_tuple = tuple(painting_ids)
            format_pding = ','.join(['%s'] * len(painting_ids))
            
            # Remove dependencies for these paintings
            print("Removing dependencies (feedback, cart items, commissions)...")
            
            # We need to handle the tuple syntax carefully for single items in SQL (x,)
            if len(painting_ids) == 1:
                p_tuple = (painting_ids[0],)
                cursor.execute("DELETE FROM tbl_feedback WHERE painting_id = %s", p_tuple) # Feedback on these paintings
                cursor.execute("DELETE FROM tbl_cart_child WHERE painting_id = %s", p_tuple) # In carts
                cursor.execute("DELETE FROM tbl_commission WHERE painting_id = %s", p_tuple) # Commissions
            else:
                cursor.execute(f"DELETE FROM tbl_feedback WHERE painting_id IN {painting_ids_tuple}")
                cursor.execute(f"DELETE FROM tbl_cart_child WHERE painting_id IN {painting_ids_tuple}")
                cursor.execute(f"DELETE FROM tbl_commission WHERE painting_id IN {painting_ids_tuple}")

            # Now delete the paintings
            print(f"Removing {len(painting_ids)} paintings...")
            if len(painting_ids) == 1:
                cursor.execute("DELETE FROM tbl_painting WHERE painting_id = %s", (painting_ids[0],))
            else:
                cursor.execute(f"DELETE FROM tbl_painting WHERE painting_id IN {painting_ids_tuple}")

        # 2. Remove the users (artists)
        # Note: If they bought anything (tbl_payment), that would be an issue, but seeded artists don't buy.
        # However, we should check if they are delivery partners (not in this case) or have other unexpected links.
        
        print("Removing artist user accounts...")
        if len(user_ids) == 1:
            cursor.execute("DELETE FROM tbl_user WHERE user_id = %s", (user_ids[0],))
        else:
            cursor.execute(f"DELETE FROM tbl_user WHERE user_id IN {user_ids_tuple}")

        conn.commit()
        print("✅ Successfully removed all dummy models and their data.")
        
    except Exception as e:
        print(f"❌ Error removing data: {e}")
        conn.rollback()
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    remove_dummy_data()
