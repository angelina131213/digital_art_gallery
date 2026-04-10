from flask import Blueprint, request, jsonify
from db import get_db_connection

paintings_bp = Blueprint('paintings', __name__)

@paintings_bp.route('/', methods=['GET'])
def get_paintings():
    """Get all approved paintings (for Gallery)"""
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database error"}), 500
    
    category_id = request.args.get('category_id')
    subcategory_id = request.args.get('subcategory_id')
    artist_id = request.args.get('artist_id')
    min_price = request.args.get('min_price')
    max_price = request.args.get('max_price')
    size = request.args.get('size')

    query = """
        SELECT DISTINCT p.*, u.name as artist_name, c.category_name 
        FROM tbl_painting p
        JOIN tbl_user u ON p.artist_id = u.user_id
        JOIN tbl_category c ON p.category_id = c.category_id
        LEFT JOIN tbl_painting_size ps ON p.painting_id = ps.painting_id
        WHERE p.status = 'approved' AND p.status != 'sold'
    """
    params = []

    if category_id:
        query += " AND p.category_id = %s"
        params.append(category_id)
    if subcategory_id:
        query += " AND p.subcategory_id = %s"
        params.append(subcategory_id)
    if artist_id:
        query += " AND p.artist_id = %s"
        params.append(artist_id)
    if min_price:
        query += " AND p.price >= %s"
        params.append(min_price)
    if max_price:
        query += " AND p.price <= %s"
        params.append(max_price)
    if size:
        query += " AND (ps.size_label = %s AND ps.stock > 0)"
        params.append(size)
    
    query += " ORDER BY p.created_at DESC"
    
    cursor = conn.cursor(dictionary=True)
    cursor.execute(query, tuple(params))
    paintings = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(paintings)

@paintings_bp.route('/<int:painting_id>', methods=['GET'])
def get_painting_detail(painting_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT p.*, u.name as artist_name, c.category_name 
        FROM tbl_painting p
        JOIN tbl_user u ON p.artist_id = u.user_id
        JOIN tbl_category c ON p.category_id = c.category_id
        WHERE p.painting_id = %s
    """
    cursor.execute(query, (painting_id,))
    painting = cursor.fetchone()
    
    if painting:
        cursor.execute("SELECT * FROM tbl_painting_size WHERE painting_id = %s", (painting_id,))
        painting['sizes'] = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify(painting)
        
    cursor.close()
    conn.close()
    return jsonify({"error": "Painting not found"}), 404

@paintings_bp.route('/<int:painting_id>', methods=['DELETE'])
def delete_painting(painting_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Check if in any carts or payments
        cursor.execute("SELECT * FROM tbl_cart_child WHERE painting_id = %s LIMIT 1", (painting_id,))
        if cursor.fetchone():
            cursor.execute("UPDATE tbl_painting SET status = 'deleted' WHERE painting_id = %s", (painting_id,))
        else:
            cursor.execute("DELETE FROM tbl_painting WHERE painting_id = %s", (painting_id,))
        conn.commit()
    except Exception as e:
        conn.rollback()
        cursor.execute("UPDATE tbl_painting SET status = 'deleted' WHERE painting_id = %s", (painting_id,))
        conn.commit()
    finally:
        cursor.close()
        conn.close()
    return jsonify({"message": "Painting deleted successfully"})

@paintings_bp.route('/<int:painting_id>', methods=['PUT'])
def update_painting(painting_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        data = request.json
        price = data.get('price')
        
        # update base price if provided (could be derived from sizes if sizes exist, but we stick to frontend logic)
        # Clear out admin feedback since the artist is making adjustments in response
        if price is not None:
             cursor.execute("UPDATE tbl_painting SET price = %s, admin_suggested_price = NULL, admin_feedback = NULL WHERE painting_id = %s", (price, painting_id))
        
        sizes = data.get('sizes')
        if sizes is not None:
            # delete old sizes
            cursor.execute("DELETE FROM tbl_painting_size WHERE painting_id = %s", (painting_id,))
            size_query = "INSERT INTO tbl_painting_size (painting_id, size_label, price, stock) VALUES (%s, %s, %s, %s)"
            size_values = [(painting_id, s.get('label') or s.get('size_label'), s['price'], s['stock']) for s in sizes if (s.get('label') or s.get('size_label')) and s.get('price')]
            if size_values:
                cursor.executemany(size_query, size_values)

        materials = data.get('materials')
        if materials is not None:
             cursor.execute("UPDATE tbl_painting SET materials = %s WHERE painting_id = %s", (materials, painting_id))
             
        extras_json = data.get('extras')
        if extras_json is not None:
            import json
            if isinstance(extras_json, list):
                extras_json = json.dumps(extras_json)
            cursor.execute("UPDATE tbl_painting SET extras = %s WHERE painting_id = %s", (extras_json, painting_id))
                
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
        
    return jsonify({"message": "Painting updated successfully"})

@paintings_bp.route('/upload', methods=['POST'])
def upload_painting():
    from app import save_file # Import helper from app
    
    # Check for file
    file = request.files.get('image_file')
    image_url = request.form.get('image_url')
    
    if file:
        saved_url = save_file(file, 'paintings')
        if saved_url:
            image_url = saved_url
            
    if not image_url:
        return jsonify({"error": "Image is required"}), 400

    artist_id = request.form.get('artist_id')
    title = request.form.get('title')
    description = request.form.get('description')
    price = request.form.get('price')
    category_id = request.form.get('category_id')
    subcategory_id = request.form.get('subcategory_id')
    
    # Custom Category Logic
    custom_category_name = request.form.get('custom_category_name')
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # If category is 'Other' (we need to find the ID for 'Other' first, or assume frontend sends it)
    # Let's check if category_name associated with category_id is 'Other'
    cursor.execute("SELECT category_name FROM tbl_category WHERE category_id = %s", (category_id,))
    cat_row = cursor.fetchone()
    
    # Use provided subcategory_id if available, otherwise it stays None (or gets set by Custom logic)
    if not subcategory_id:
        subcategory_id = None
    
    # Allow custom subcategories for both "Other" and "Customize" categories
    if cat_row and cat_row[0] in ('Other', 'Customize') and custom_category_name:
        # Check if subcategory exists
        cursor.execute("SELECT subcategory_id FROM tbl_subcategory WHERE category_id = %s AND subcategory_name = %s", (category_id, custom_category_name))
        existing_sub = cursor.fetchone()
        
        if existing_sub:
            subcategory_id = existing_sub[0]
        else:
            # Create new subcategory
            cursor.execute("INSERT INTO tbl_subcategory (category_id, subcategory_name) VALUES (%s, %s)", (category_id, custom_category_name))
            conn.commit()
            subcategory_id = cursor.lastrowid
            
    materials = request.form.get('materials')
    extras_json = request.form.get('extras')
    
    query = """
        INSERT INTO tbl_painting (artist_id, category_id, subcategory_id, title, description, price, materials, extras, image_url, status)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'pending')
    """
    cursor.execute(query, (artist_id, category_id, subcategory_id, title, description, price, materials, extras_json, image_url))
    painting_id = cursor.lastrowid
    
    sizes_json = request.form.get('sizes')
    if sizes_json:
        import json
        try:
            sizes_data = json.loads(sizes_json)
            size_query = "INSERT INTO tbl_painting_size (painting_id, size_label, price, stock) VALUES (%s, %s, %s, %s)"
            size_values = [(painting_id, s['label'], s['price'], s['stock']) for s in sizes_data if s.get('label') and s.get('price')]
            if size_values:
                cursor.executemany(size_query, size_values)
        except Exception as e:
            print("Error parsing or saving sizes:", e)
            
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"message": "Painting uploaded successfully, waiting for approval"}), 201

@paintings_bp.route('/categories', methods=['GET'])
def get_categories():
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = conn.cursor(dictionary=True)
    
    # Query to get categories and subcategories that actually have approved paintings
    # We use DISTINCT to avoid duplicates
    query = """
        SELECT DISTINCT c.category_id, c.category_name, c.description, 
               s.subcategory_id, s.subcategory_name
        FROM tbl_category c
        LEFT JOIN tbl_subcategory s ON c.category_id = s.category_id
        ORDER BY c.category_id, s.subcategory_name
    """
    cursor.execute(query)
    rows = cursor.fetchall()
    
    cursor.close()
    conn.close()

    # Process rows into nested structure
    categories_map = {}
    for row in rows:
        cat_id = row['category_id']
        if cat_id not in categories_map:
            categories_map[cat_id] = {
                "category_id": cat_id,
                "category_name": row['category_name'],
                "description": row['description'],
                "subcategories": []
            }
        
        if row['subcategory_id']:
            categories_map[cat_id]["subcategories"].append({
                "subcategory_id": row['subcategory_id'],
                "subcategory_name": row['subcategory_name']
            })

    return jsonify(list(categories_map.values()))

@paintings_bp.route('/artist/<int:artist_id>', methods=['GET'])
def get_artist_paintings(artist_id):
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database error"}), 500
    
    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT p.*, c.category_name 
        FROM tbl_painting p
        JOIN tbl_category c ON p.category_id = c.category_id
        WHERE p.artist_id = %s
        ORDER BY p.created_at DESC
    """
    cursor.execute(query, (artist_id,))
    paintings = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(paintings)

@paintings_bp.route('/materials', methods=['GET'])
def get_materials():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database error"}), 500
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM tbl_material ORDER BY material_name")
    mats = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(mats)

@paintings_bp.route('/price-ranges', methods=['GET'])
def get_public_price_ranges():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database error"}), 500
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM tbl_price_range ORDER BY min_price ASC")
    ranges = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(ranges)


