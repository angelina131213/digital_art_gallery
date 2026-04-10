from flask import Blueprint, jsonify

home_bp = Blueprint('home', __name__)

@home_bp.route('/featured', methods=['GET'])
def get_featured_paintings():
    # In a real app, you might query the DB. For now, we return mock data or DB data if available.
    # We will try to fetch from DB first, if empty, return structure for frontend testing.
    from db import get_db_connection
    conn = get_db_connection()
    
    if conn:
        cursor = conn.cursor(dictionary=True)
        # Get 4 random or latest approved paintings
        query = """
            SELECT p.*, u.name as artist_name 
            FROM tbl_painting p
            JOIN tbl_user u ON p.artist_id = u.user_id
            WHERE p.status = 'approved'
            ORDER BY p.created_at DESC
            LIMIT 4
        """
        cursor.execute(query)
        paintings = cursor.fetchall()
        cursor.close()
        conn.close()
        
        if paintings:
            return jsonify(paintings)

    # Mock Data if DB is empty or fails
    mock_paintings = [
        {
            "painting_id": 101,
            "title": "Sunset over Venice",
            "artist_name": "Leonardo Da Vinci (Mock)",
            "price": "450.00",
            "image_url": "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119"
        },
        {
            "painting_id": 102,
            "title": "Abstract Thoughts",
            "artist_name": "Pablo Picasso (Mock)",
            "price": "1200.00",
            "image_url": "https://images.unsplash.com/photo-1549887552-93f8efb87349"
        },
        {
            "painting_id": 103,
            "title": "Nature's Whisper",
            "artist_name": "Claude Monet (Mock)",
            "price": "850.00",
            "image_url": "https://images.unsplash.com/photo-1518998053901-5348d3969105"
        },
        {
            "painting_id": 104,
            "title": "Urban Chaos",
            "artist_name": "Banksy (Mock)",
            "price": "340.00",
            "image_url": "https://images.unsplash.com/photo-1541963463532-d68292c34b19"
        }
    ]
    return jsonify(mock_paintings)
