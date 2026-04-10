from flask import Blueprint, request, jsonify
from db import get_db_connection

feedback_bp = Blueprint('feedback', __name__)

@feedback_bp.route('/add', methods=['POST'])
def add_feedback():
    data = request.json
    user_id = data.get('user_id')
    painting_id = data.get('painting_id')
    rating = data.get('rating')
    comment = data.get('comment')
    
    if not all([user_id, painting_id, rating]):
        return jsonify({"error": "Missing required fields"}), 400
        
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            INSERT INTO tbl_feedback (user_id, painting_id, rating, comment)
            VALUES (%s, %s, %s, %s)
        """, (user_id, painting_id, rating, comment))
        conn.commit()
        return jsonify({"message": "Feedback submitted successfully"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@feedback_bp.route('/painting/<int:painting_id>', methods=['GET'])
def get_painting_feedback(painting_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute("""
        SELECT f.rating, f.comment, f.created_at, u.name as user_name
        FROM tbl_feedback f
        JOIN tbl_user u ON f.user_id = u.user_id
        WHERE f.painting_id = %s
        ORDER BY f.created_at DESC
    """, (painting_id,))
    
    feedback = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return jsonify(feedback)
