from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from db import get_db_connection
import mysql.connector

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    from app import save_file
    
    # Support both JSON and FormData
    if request.is_json:
        data = request.json
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        phone = data.get('phone')
        user_type = data.get('user_type')
        bio = data.get('bio', '')
        profile_image = data.get('profile_image', '')
    else:
        name = request.form.get('name')
        email = request.form.get('email')
        password = request.form.get('password')
        phone = request.form.get('phone')
        user_type = request.form.get('user_type')
        bio = request.form.get('bio', '')
        profile_image = request.form.get('profile_image', '')

    # Address fields (for artists mainly)
    address = request.form.get('address', '') if not request.is_json else data.get('address', '')
    city = request.form.get('city', '') if not request.is_json else data.get('city', '')
    state = request.form.get('state', '') if not request.is_json else data.get('state', '')
    pincode = request.form.get('pincode', '') if not request.is_json else data.get('pincode', '')
        
    file = request.files.get('image_file')
    if file:
        saved_url = save_file(file, 'profiles')
        if saved_url:
            profile_image = saved_url

    if not all([name, email, password, user_type]):
        return jsonify({"error": "Missing required fields"}), 400

    # Strict Validation: Profile image mandatory for artists
    if user_type == 'artist' and not profile_image:
        return jsonify({"error": "Profile image is mandatory for artists"}), 400

    hashed_password = generate_password_hash(password)

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor()
    try:
        # Check if email exists
        check_query = "SELECT email FROM tbl_user WHERE email = %s"
        cursor.execute(check_query, (email,))
        if cursor.fetchone():
            return jsonify({"error": "Email already exists"}), 409

        query = """
            INSERT INTO tbl_user (name, email, password, phone, user_type, bio, profile_image, address, city, state, pincode) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        cursor.execute(query, (name, email, hashed_password, phone, user_type, bio, profile_image, address, city, state, pincode))
        conn.commit()
        return jsonify({"message": "Registration successful"}), 201
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400
    finally:
        cursor.close()
        conn.close()

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    query = "SELECT * FROM tbl_user WHERE email = %s"
    cursor.execute(query, (email,))
    user = cursor.fetchone()
    cursor.close()
    conn.close()

    if user and check_password_hash(user['password'], password):
        user_data = {
            "user_id": user['user_id'],
            "name": user['name'],
            "email": user['email'],
            "phone": user.get('phone') or '',
            "bio": user.get('bio') or '',
            "user_type": user['user_type'],
            "profile_image": user.get('profile_image'),
            "address": user.get('address') or '',
            "city": user.get('city') or '',
            "state": user.get('state') or '',
            "pincode": user.get('pincode') or ''
        }
        return jsonify({"message": "Login successful", "user": user_data}), 200
    else:
        return jsonify({"error": "Invalid credentials"}), 401

@auth_bp.route('/update-profile', methods=['PUT'])
def update_profile():
    from app import save_file
    
    # Handle both JSON and FormData
    # request.form for fields, request.files for file
    
    user_id = request.form.get('user_id') or (request.json.get('user_id') if request.is_json else None)
    name = request.form.get('name') or (request.json.get('name') if request.is_json else None)
    phone = request.form.get('phone') or (request.json.get('phone') if request.is_json else None)
    bio = request.form.get('bio') or (request.json.get('bio') if request.is_json else None)
    
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    
    cursor = conn.cursor(dictionary=True)
    try:
        # Fetch existing user to preserve data
        cursor.execute("SELECT * FROM tbl_user WHERE user_id = %s", (user_id,))
        old_user = cursor.fetchone()
        
        if not old_user:
            return jsonify({"error": "User not found"}), 404

        final_name = name if name is not None and name != '' else old_user['name']
        final_phone = phone if phone is not None else old_user['phone']
        final_bio = bio if bio is not None else old_user['bio']

        # Address fields
        address = request.form.get('address') or (request.json.get('address') if request.is_json else None)
        city_val = request.form.get('city') or (request.json.get('city') if request.is_json else None)
        state_val = request.form.get('state') or (request.json.get('state') if request.is_json else None)
        pincode_val = request.form.get('pincode') or (request.json.get('pincode') if request.is_json else None)

        final_address = address if address is not None else old_user.get('address', '')
        final_city = city_val if city_val is not None else old_user.get('city', '')
        final_state = state_val if state_val is not None else old_user.get('state', '')
        final_pincode = pincode_val if pincode_val is not None else old_user.get('pincode', '')
        
        profile_image = old_user['profile_image']
        file = request.files.get('image_file')

        if file:
            saved_url = save_file(file, 'profiles')
            if saved_url:
                profile_image = saved_url

        query = """
            UPDATE tbl_user 
            SET name = %s, phone = %s, bio = %s, profile_image = %s, address = %s, city = %s, state = %s, pincode = %s
            WHERE user_id = %s
        """
        cursor.execute(query, (final_name, final_phone, final_bio, profile_image, final_address, final_city, final_state, final_pincode, user_id))
        conn.commit()
        
        # Fetch updated user to return
        # Switch to dictionary cursor
        cursor.close()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM tbl_user WHERE user_id = %s", (user_id,))
        updated_user = cursor.fetchone()
        
        if updated_user:
            del updated_user['password']

        return jsonify({"message": "Profile updated successfully", "user": updated_user}), 200
    except mysql.connector.Error as err:
        return jsonify({"error": str(err)}), 400
    finally:
        if 'cursor' in locals() and cursor: cursor.close()
        if 'conn' in locals() and conn: conn.close()
