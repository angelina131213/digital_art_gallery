from flask import Blueprint, request, jsonify
from db import get_db_connection

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/pending', methods=['GET'])
def get_pending_paintings():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT p.*, u.name as artist_name 
        FROM tbl_painting p
        JOIN tbl_user u ON p.artist_id = u.user_id
        WHERE p.status = 'pending'
    """
    cursor.execute(query)
    paintings = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(paintings)

@admin_bp.route('/approve', methods=['POST'])
def approve_painting():
    data = request.json
    painting_id = data.get('painting_id')
    action = data.get('action') # 'approve', 'reject', or 'propose'
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    status_msg = ""
    if action == 'approve':
        status_msg = "approved"
        cursor.execute("UPDATE tbl_painting SET status = 'approved', admin_suggested_price = NULL, admin_feedback = NULL WHERE painting_id = %s", (painting_id,))
    elif action == 'reject':
        status_msg = "rejected"
        cursor.execute("UPDATE tbl_painting SET status = 'rejected' WHERE painting_id = %s", (painting_id,))
    elif action == 'propose':
        suggested_price = data.get('suggested_price')
        feedback = data.get('feedback', 'Admin proposed a price change.')
        status_msg = "price proposed"
        cursor.execute("UPDATE tbl_painting SET admin_suggested_price = %s, admin_feedback = %s WHERE painting_id = %s", (suggested_price, feedback, painting_id))
        
    conn.commit()
    cursor.close()
    conn.close()
    
    return jsonify({"message": f"Painting {status_msg}"}), 200

@admin_bp.route('/stats', methods=['GET'])
def get_stats():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    # Total Commissions
    cursor.execute("SELECT SUM(admin_commission) as total_commission, SUM(delivery_commission) as total_delivery_commission FROM tbl_commission")
    earnings = cursor.fetchone()
    
    # Total Users
    cursor.execute("SELECT COUNT(*) as total_users FROM tbl_user")
    users = cursor.fetchone()
    
    cursor.close()
    conn.close()
    
    return jsonify({
        "earnings": earnings['total_commission'] or 0,
        "delivery_commissions": earnings['total_delivery_commission'] or 0,
        "users": users['total_users']
    })

@admin_bp.route('/analytics/sales', methods=['GET'])
def get_sales_analytics():
    period = request.args.get('period', 'monthly')
    year = request.args.get('year')
    month = request.args.get('month') # Optional filter
    start_year = request.args.get('start_year')
    end_year = request.args.get('end_year')
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    if period == 'monthly':
        if not year:
            import datetime
            year = datetime.datetime.now().year
            
        if month and month != 'all':
            # Daily breakdown for specific month
            query = """
                SELECT 
                    DAY(payment_date) as name, 
                    SUM(amount) as value,
                    COUNT(*) as orders
                FROM tbl_payment
                WHERE YEAR(payment_date) = %s AND MONTH(payment_date) = %s AND payment_status = 'completed'
                GROUP BY DAY(payment_date)
                ORDER BY DAY(payment_date)
            """
            cursor.execute(query, (year, month))
        else:
            # Monthly breakdown for the year
            query = """
                SELECT 
                    MONTHNAME(payment_date) as name, 
                    MONTH(payment_date) as month_num,
                    SUM(amount) as value,
                    COUNT(*) as orders
                FROM tbl_payment
                WHERE YEAR(payment_date) = %s AND payment_status = 'completed'
                GROUP BY MONTH(payment_date), MONTHNAME(payment_date)
                ORDER BY MONTH(payment_date)
            """
            cursor.execute(query, (year,))
        
    else: # annual
        params = []
        where_clause = "WHERE payment_status = 'completed'"
        
        if start_year:
            where_clause += " AND YEAR(payment_date) >= %s"
            params.append(start_year)
        if end_year:
            where_clause += " AND YEAR(payment_date) <= %s"
            params.append(end_year)

        query = f"""
            SELECT 
                YEAR(payment_date) as name, 
                SUM(amount) as value,
                COUNT(*) as orders
            FROM tbl_payment
            {where_clause}
            GROUP BY YEAR(payment_date)
            ORDER BY YEAR(payment_date)
        """
        cursor.execute(query, tuple(params))

    data = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(data)

@admin_bp.route('/analytics/categories', methods=['GET'])
def get_category_analytics():
    period = request.args.get('period', 'monthly')
    year = request.args.get('year')
    month = request.args.get('month')
    start_year = request.args.get('start_year')
    end_year = request.args.get('end_year')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    where_clause = "WHERE pay.payment_status = 'completed'"
    params = []

    if period == 'monthly':
        if not year:
            import datetime
            year = datetime.datetime.now().year
        where_clause += " AND YEAR(pay.payment_date) = %s"
        params.append(year)
        
        if month and month != 'all':
            where_clause += " AND MONTH(pay.payment_date) = %s"
            params.append(month)
            
    elif period == 'annual':
        if start_year:
            where_clause += " AND YEAR(pay.payment_date) >= %s"
            params.append(start_year)
        if end_year:
            where_clause += " AND YEAR(pay.payment_date) <= %s"
            params.append(end_year)
    
    query = f"""
        SELECT 
            c.category_name as name,
            COUNT(cc.painting_id) as value,
            SUM(p.price) as revenue
        FROM tbl_payment pay
        JOIN tbl_cart_child cc ON pay.cart_id = cc.cart_id
        JOIN tbl_painting p ON cc.painting_id = p.painting_id
        JOIN tbl_category c ON p.category_id = c.category_id
        {where_clause}
        GROUP BY c.category_id, c.category_name
    """
    cursor.execute(query, tuple(params))
    data = cursor.fetchall()
    
    cursor.close()
    conn.close()
    return jsonify(data)

@admin_bp.route('/analytics/summary', methods=['GET'])
def get_analytics_summary():
    period = request.args.get('period', 'monthly')
    year = request.args.get('year')
    month = request.args.get('month')
    start_year = request.args.get('start_year')
    end_year = request.args.get('end_year')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    where_clause = "WHERE payment_status = 'completed'"
    params = []

    if period == 'monthly':
        if not year:
            import datetime
            year = datetime.datetime.now().year
        where_clause += " AND YEAR(payment_date) = %s"
        params.append(year)
        
        if month and month != 'all':
            where_clause += " AND MONTH(payment_date) = %s"
            params.append(month)
            
    elif period == 'annual':
        if start_year:
            where_clause += " AND YEAR(payment_date) >= %s"
            params.append(start_year)
        if end_year:
            where_clause += " AND YEAR(payment_date) <= %s"
            params.append(end_year)

    cursor.execute(f"SELECT COALESCE(SUM(amount), 0) as total_revenue, COUNT(*) as total_orders, COALESCE(AVG(amount), 0) as avg_order_value FROM tbl_payment {where_clause}", tuple(params))
    stats = cursor.fetchone()
    
    # Get commissions for same period
    commission_query = f"""
        SELECT 
            COALESCE(SUM(c.admin_commission), 0) as total_admin_commission,
            COALESCE(SUM(c.delivery_commission), 0) as total_delivery_commission
        FROM tbl_commission c
        JOIN tbl_payment p ON c.payment_id = p.payment_id
        {where_clause.replace('payment_date', 'p.payment_date').replace('payment_status', 'p.payment_status')}
    """
    cursor.execute(commission_query, tuple(params))
    comm_stats = cursor.fetchone()
    
    stats.update(comm_stats or {})
    
    cursor.close()
    conn.close()
    
    return jsonify({
        "total_revenue": float(stats.get('total_revenue') or 0),
        "total_orders": int(stats.get('total_orders') or 0),
        "avg_order_value": float(stats.get('avg_order_value') or 0),
        "total_admin_commission": float(stats.get('total_admin_commission') or 0),
        "total_delivery_commission": float(stats.get('total_delivery_commission') or 0)
    })

@admin_bp.route('/payments', methods=['GET'])
def get_all_payments():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT 
            p.payment_id, p.amount as total_amount, p.payment_status, p.payment_date,
            u.name as customer_name, u.email as customer_email,
            pt.title as painting_title, pt.painting_id, pt.image_url,
            art.name as artist_name,
            c.admin_commission, c.artist_earnings, c.delivery_commission
        FROM tbl_payment p
        JOIN tbl_user u ON p.user_id = u.user_id
        JOIN tbl_cart_child cc ON p.cart_id = cc.cart_id
        JOIN tbl_painting pt ON cc.painting_id = pt.painting_id
        JOIN tbl_user art ON pt.artist_id = art.user_id
        LEFT JOIN tbl_commission c ON p.payment_id = c.payment_id AND pt.painting_id = c.painting_id
        WHERE p.payment_status = 'completed'
        ORDER BY p.payment_date DESC
    """
    cursor.execute(query)
    payments = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(payments)

# ─── Category Management ───────────────────────────────────────

@admin_bp.route('/categories', methods=['GET'])
def admin_get_categories():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM tbl_category ORDER BY category_name")
    cats = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(cats)

@admin_bp.route('/categories', methods=['POST'])
def admin_add_category():
    data = request.json
    name = data.get('category_name', '').strip()
    desc = data.get('description', '').strip()
    if not name:
        return jsonify({"error": "Category name is required"}), 400
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT category_id FROM tbl_category WHERE LOWER(category_name) = LOWER(%s)", (name,))
        if cursor.fetchone():
            return jsonify({"error": "A category with this name already exists"}), 400
        cursor.execute("INSERT INTO tbl_category (category_name, description) VALUES (%s, %s)", (name, desc))
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify({"message": "Category added"}), 201

@admin_bp.route('/categories/<int:cat_id>', methods=['DELETE'])
def admin_delete_category(cat_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM tbl_subcategory WHERE category_id = %s", (cat_id,))
        cursor.execute("DELETE FROM tbl_category WHERE category_id = %s", (cat_id,))
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify({"message": "Category deleted"})

# ─── Subcategory Management ────────────────────────────────────

@admin_bp.route('/subcategories', methods=['POST'])
def admin_add_subcategory():
    data = request.json
    cat_id = data.get('category_id')
    name = data.get('subcategory_name', '').strip()
    if not cat_id or not name:
        return jsonify({"error": "Category and subcategory name required"}), 400
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT subcategory_id FROM tbl_subcategory WHERE category_id = %s AND LOWER(subcategory_name) = LOWER(%s)", (cat_id, name))
        if cursor.fetchone():
            return jsonify({"error": "This subcategory already exists in the selected category"}), 400
        cursor.execute("INSERT INTO tbl_subcategory (category_id, subcategory_name) VALUES (%s, %s)", (cat_id, name))
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify({"message": "Subcategory added"}), 201

@admin_bp.route('/subcategories/<int:sub_id>', methods=['DELETE'])
def admin_delete_subcategory(sub_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM tbl_subcategory WHERE subcategory_id = %s", (sub_id,))
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify({"message": "Subcategory deleted"})

# ─── Material Management ──────────────────────────────────────

@admin_bp.route('/materials', methods=['GET'])
def admin_get_materials():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM tbl_material ORDER BY material_name")
    mats = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(mats)

@admin_bp.route('/materials', methods=['POST'])
def admin_add_material():
    data = request.json
    name = data.get('material_name', '').strip()
    if not name:
        return jsonify({"error": "Material name is required"}), 400
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO tbl_material (material_name) VALUES (%s)", (name,))
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify({"message": "Material added"}), 201

@admin_bp.route('/materials/<int:mat_id>', methods=['DELETE'])
def admin_delete_material(mat_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM tbl_material WHERE material_id = %s", (mat_id,))
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify({"message": "Material deleted"})

# ─── Price Range Management ────────────────────────────────────

@admin_bp.route('/settings/price-ranges', methods=['GET'])
def get_price_ranges():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM tbl_price_range ORDER BY min_price ASC")
    ranges = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(ranges)

@admin_bp.route('/settings/price-ranges', methods=['POST'])
def add_price_range():
    data = request.json
    label = data.get('label', '').strip()
    min_p = data.get('min_price', 0)
    max_p = data.get('max_price', 9999999)
    if not label:
        return jsonify({"error": "Label is required"}), 400
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO tbl_price_range (label, min_price, max_price) VALUES (%s, %s, %s)", (label, min_p, max_p))
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify({"message": "Price range added"}), 201

@admin_bp.route('/settings/price-ranges/<int:range_id>', methods=['DELETE'])
def delete_price_range(range_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM tbl_price_range WHERE range_id = %s", (range_id,))
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify({"message": "Price range deleted"})

# ─── User Management ──────────────────────────────────────

@admin_bp.route('/users', methods=['GET'])
def get_all_users():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = """
            SELECT user_id, name, email, phone, user_type, bio, profile_image, created_at 
            FROM tbl_user 
            ORDER BY created_at DESC
        """
        cursor.execute(query)
        users = cursor.fetchall()
        return jsonify(users)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()
