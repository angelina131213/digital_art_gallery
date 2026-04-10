from flask import Blueprint, jsonify
from db import get_db_connection

artists_bp = Blueprint('artists', __name__)

@artists_bp.route('/', methods=['GET'])
def get_artists():
    """Get all registered artists"""
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT user_id, name, email, bio, profile_image, created_at 
        FROM tbl_user 
        WHERE user_type = 'artist' AND status = 'active'
        ORDER BY created_at DESC
    """
    cursor.execute(query)
    artists = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return jsonify(artists)

@artists_bp.route('/<int:artist_id>', methods=['GET'])
def get_artist_by_id(artist_id):
    """Get single artist public details"""
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    
    # Get artist details
    cursor.execute("""
        SELECT user_id, name, bio, profile_image, created_at, email
        FROM tbl_user 
        WHERE user_id = %s AND user_type = 'artist'
    """, (artist_id,))
    artist = cursor.fetchone()
    
    if not artist:
        return jsonify({"error": "Artist not found"}), 404

    # Get their approved paintings
    cursor.execute("""
        SELECT painting_id, title, price, image_url, category_id, status
        FROM tbl_painting
        WHERE artist_id = %s AND status = 'approved'
        ORDER BY created_at DESC
    """, (artist_id,))
    paintings = cursor.fetchall()

    artist['paintings'] = paintings
    
    cursor.close()
    conn.close()
    
    return jsonify(artist)

@artists_bp.route('/stats/<int:artist_id>', methods=['GET'])
def get_artist_stats(artist_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    
    # Get total earnings and sold count from tbl_commission (or tbl_painting if commission doesn't exist yet for all)
    # Let's check status 'sold' in tbl_painting and sum price for simplicity if commission is more complex
    # But usually artist_earnings is what they actually get. 
    # Let's try to get both.
    
    query = """
        SELECT 
            COALESCE(SUM(p.price), 0) as total_revenue,
            COUNT(p.painting_id) as sold_count,
            (SELECT COALESCE(SUM(artist_earnings), 0) FROM tbl_commission WHERE painting_id IN (SELECT painting_id FROM tbl_painting WHERE artist_id = %s)) as net_earnings
        FROM tbl_painting p
        WHERE p.artist_id = %s AND p.status = 'sold'
    """
    cursor.execute(query, (artist_id, artist_id))
    stats = cursor.fetchone()
    
    cursor.close()
    conn.close()
    
    return jsonify(stats)
