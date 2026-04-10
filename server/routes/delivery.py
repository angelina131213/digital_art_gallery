from flask import Blueprint, request, jsonify
from db import get_db_connection
import mysql.connector

delivery_bp = Blueprint('delivery', __name__)

# Module 1: Delivery Partner Management (Admin view)
@delivery_bp.route('/partners', methods=['GET'])
def get_partners():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT user_id, name, email, phone, status FROM tbl_user WHERE user_type = 'delivery'")
    partners = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(partners)

# Module 2: Delivery Assignment (Fetch pending deliveries)
# Module 2: Delivery Assignment (Fetch pending deliveries)
@delivery_bp.route('/unassigned', methods=['GET'])
def get_unassigned_deliveries():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT d.delivery_id, d.status, d.delivery_address, p.amount, u.name as customer_name, u.phone as customer_phone,
               GROUP_CONCAT(paint.title SEPARATOR ', ') as items,
               MAX(artist.name) as artist_name,
               MAX(artist.address) as pickup_address,
               MAX(artist.city) as pickup_city,
               MAX(artist.state) as pickup_state,
               MAX(artist.pincode) as pickup_pincode,
               (p.amount * 0.05) as estimated_commission
        FROM tbl_delivery d
        JOIN tbl_payment p ON d.payment_id = p.payment_id
        JOIN tbl_user u ON p.user_id = u.user_id
        JOIN tbl_cart_child cc ON p.cart_id = cc.cart_id
        JOIN tbl_painting paint ON cc.painting_id = paint.painting_id
        LEFT JOIN tbl_user artist ON paint.artist_id = artist.user_id
        WHERE d.partner_id IS NULL
        GROUP BY d.delivery_id
    """
    cursor.execute(query)
    deliveries = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(deliveries)

@delivery_bp.route('/accept', methods=['POST'])
def accept_delivery():
    data = request.json
    delivery_id = data.get('delivery_id')
    partner_id = data.get('partner_id')
    
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        # Check if already assigned
        cursor.execute("SELECT partner_id FROM tbl_delivery WHERE delivery_id = %s", (delivery_id,))
        result = cursor.fetchone()
        if result and result[0]:
             return jsonify({"error": "Delivery already assigned"}), 400

        cursor.execute(
            "UPDATE tbl_delivery SET partner_id = %s, status = 'processing' WHERE delivery_id = %s", 
            (partner_id, delivery_id)
        )
        conn.commit()
        return jsonify({"message": "Delivery accepted successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

@delivery_bp.route('/assign', methods=['POST'])
def assign_delivery():
    data = request.json
    delivery_id = data.get('delivery_id')
    partner_id = data.get('partner_id')
    estimated_date = data.get('estimated_date')  # Expected format: YYYY-MM-DD
    
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        if estimated_date:
            cursor.execute(
                "UPDATE tbl_delivery SET partner_id = %s, estimated_date = %s, status = 'shipped' WHERE delivery_id = %s", 
                (partner_id, estimated_date, delivery_id)
            )
        else:
            cursor.execute(
                "UPDATE tbl_delivery SET partner_id = %s, status = 'shipped' WHERE delivery_id = %s", 
                (partner_id, delivery_id)
            )
        conn.commit()
        return jsonify({"message": "Delivery assigned successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

# Module 3: Delivery Management (Partner view - their tasks)
@delivery_bp.route('/my-tasks/<int:partner_id>', methods=['GET'])
def get_partner_tasks(partner_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT d.delivery_id, d.status, d.delivery_address, p.amount, u.name as customer_name, u.phone as customer_phone,
               GROUP_CONCAT(paint.title SEPARATOR ', ') as items,
               MAX(artist.name) as artist_name,
               MAX(artist.address) as pickup_address,
               MAX(artist.city) as pickup_city,
               MAX(artist.state) as pickup_state,
               MAX(artist.pincode) as pickup_pincode,
               (p.amount * 0.05) as commission
        FROM tbl_delivery d
        JOIN tbl_payment p ON d.payment_id = p.payment_id
        JOIN tbl_user u ON p.user_id = u.user_id
        JOIN tbl_cart_child cc ON p.cart_id = cc.cart_id
        JOIN tbl_painting paint ON cc.painting_id = paint.painting_id
        LEFT JOIN tbl_user artist ON paint.artist_id = artist.user_id
        WHERE d.partner_id = %s
        GROUP BY d.delivery_id
    """
    cursor.execute(query, (partner_id,))
    tasks = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(tasks)

@delivery_bp.route('/update-status', methods=['POST'])
def update_delivery_status():
    data = request.json
    delivery_id = data.get('delivery_id')
    status = data.get('status') # 'shipped', 'delivered'
    courier_details = data.get('courier_details')
    
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        if courier_details:
             cursor.execute("UPDATE tbl_delivery SET status = %s, courier_details = %s WHERE delivery_id = %s", (status, courier_details, delivery_id))
        else:
             cursor.execute("UPDATE tbl_delivery SET status = %s WHERE delivery_id = %s", (status, delivery_id))
             
        conn.commit()
        return jsonify({"message": "Status updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

# Get all deliveries (for admin overview)
@delivery_bp.route('/all', methods=['GET'])
def get_all_deliveries():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT d.delivery_id, d.status, d.estimated_date, d.partner_id,
               p.amount, u.name as customer_name, u.phone as customer_phone,
               dp.name as partner_name, (p.amount * 0.05) as delivery_commission
        FROM tbl_delivery d
        JOIN tbl_payment p ON d.payment_id = p.payment_id
        JOIN tbl_user u ON p.user_id = u.user_id
        LEFT JOIN tbl_user dp ON d.partner_id = dp.user_id
        ORDER BY d.delivery_id DESC
    """
    cursor.execute(query)
    deliveries = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(deliveries)

# Update delivery details (partner and/or estimated date)
@delivery_bp.route('/update', methods=['PUT'])
def update_delivery():
    data = request.json
    delivery_id = data.get('delivery_id')
    partner_id = data.get('partner_id')
    estimated_date = data.get('estimated_date')
    status = data.get('status')
    
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        updates = []
        values = []
        
        if partner_id is not None:
            updates.append("partner_id = %s")
            values.append(partner_id)
        if estimated_date is not None:
            updates.append("estimated_date = %s")
            values.append(estimated_date)
        if status is not None:
            updates.append("status = %s")
            values.append(status)
        
        if updates:
            values.append(delivery_id)
            query = f"UPDATE tbl_delivery SET {', '.join(updates)} WHERE delivery_id = %s"
            cursor.execute(query, tuple(values))
            conn.commit()
        
        return jsonify({"message": "Delivery updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

# Create a new delivery partner (Admin only)
@delivery_bp.route('/partners', methods=['POST'])
def create_partner():
    from werkzeug.security import generate_password_hash
    
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    phone = data.get('phone')
    
    if not all([name, email, password]):
        return jsonify({"error": "Name, email, and password are required"}), 400
    
    hashed_password = generate_password_hash(password)
    
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        # Check if email exists
        cursor.execute("SELECT email FROM tbl_user WHERE email = %s", (email,))
        if cursor.fetchone():
            return jsonify({"error": "Email already exists"}), 409
        
        query = """
            INSERT INTO tbl_user (name, email, password, phone, user_type, status) 
            VALUES (%s, %s, %s, %s, 'delivery', 'active')
        """
        cursor.execute(query, (name, email, hashed_password, phone))
        conn.commit()
        
        new_id = cursor.lastrowid
        return jsonify({
            "message": "Delivery partner created successfully",
            "partner": {
                "user_id": new_id,
                "name": name,
                "email": email,
                "phone": phone,
                "status": "active"
            }
        }), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

# Delete a delivery partner
@delivery_bp.route('/partners/<int:partner_id>', methods=['DELETE'])
def delete_partner(partner_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        # Check if partner has any assigned deliveries
        cursor.execute("SELECT COUNT(*) FROM tbl_delivery WHERE partner_id = %s", (partner_id,))
        count = cursor.fetchone()[0]
        if count > 0:
            return jsonify({"error": "Cannot delete partner with assigned deliveries. Reassign deliveries first."}), 400
        
        cursor.execute("DELETE FROM tbl_user WHERE user_id = %s AND user_type = 'delivery'", (partner_id,))
        conn.commit()
        
        if cursor.rowcount == 0:
            return jsonify({"error": "Partner not found"}), 404
            
        return jsonify({"message": "Partner deleted successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

# Update/Edit a delivery partner
@delivery_bp.route('/partners/<int:partner_id>', methods=['PUT'])
def update_partner(partner_id):
    data = request.json
    name = data.get('name')
    phone = data.get('phone')
    status = data.get('status')
    
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        # Check if partner exists first
        cursor.execute("SELECT user_id FROM tbl_user WHERE user_id = %s AND user_type = 'delivery'", (partner_id,))
        if not cursor.fetchone():
            return jsonify({"error": "Partner not found"}), 404

        updates = []
        values = []
        
        if name:
            updates.append("name = %s")
            values.append(name)
        if phone is not None:
            updates.append("phone = %s")
            values.append(phone)
        if status:
            updates.append("status = %s")
            values.append(status)
        
        if not updates:
            return jsonify({"error": "No fields to update"}), 400
        
        values.append(partner_id)
        query = f"UPDATE tbl_user SET {', '.join(updates)} WHERE user_id = %s"
        cursor.execute(query, tuple(values))
        conn.commit()
        
        # Return updated partner info
        cursor.close()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT user_id, name, email, phone, status FROM tbl_user WHERE user_id = %s", (partner_id,))
        partner = cursor.fetchone()
        
        return jsonify({
            "message": "Partner updated successfully",
            "partner": partner
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
