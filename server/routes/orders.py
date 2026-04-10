from flask import Blueprint, request, jsonify
from db import get_db_connection
from datetime import datetime

orders_bp = Blueprint('orders', __name__)

# ── Artist: Get My Orders ──
@orders_bp.route('/artist/<int:artist_id>', methods=['GET'])
def get_artist_orders(artist_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT ao.*, p.title, p.image_url, p.price as painting_price,
               c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
               COALESCE(NULLIF(ao.pickup_address, ''), a.address) as pickup_address,
               COALESCE(NULLIF(ao.pickup_city, ''), a.city) as pickup_city,
               COALESCE(NULLIF(ao.pickup_state, ''), a.state) as pickup_state,
               COALESCE(NULLIF(ao.pickup_pincode, ''), a.pincode) as pickup_pincode
        FROM tbl_artist_order ao
        JOIN tbl_painting p ON ao.painting_id = p.painting_id
        JOIN tbl_user c ON ao.customer_id = c.user_id
        JOIN tbl_user a ON ao.artist_id = a.user_id
        WHERE ao.artist_id = %s
        ORDER BY ao.created_at DESC
    """, (artist_id,))
    orders = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(orders)

# ── Artist: Accept Order ──
@orders_bp.route('/accept/<int:order_id>', methods=['PUT'])
def accept_order(order_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE tbl_artist_order SET order_status = 'accepted' WHERE order_id = %s", (order_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"message": "Order accepted"}), 200

# ── Artist: Ship Order ──
@orders_bp.route('/ship/<int:order_id>', methods=['PUT'])
def ship_order(order_id):
    data = request.json
    courier_name = data.get('courier_name')
    tracking_number = data.get('tracking_number')

    if not courier_name or not tracking_number:
        return jsonify({"error": "Courier name and tracking number are required"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE tbl_artist_order 
        SET order_status = 'shipped', courier_name = %s, tracking_number = %s, shipped_date = %s
        WHERE order_id = %s
    """, (courier_name, tracking_number, datetime.now(), order_id))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"message": "Order marked as shipped"}), 200

# ── Artist: Upload Shipment Proof ──
@orders_bp.route('/ship-proof/<int:order_id>', methods=['PUT'])
def upload_ship_proof(order_id):
    from app import save_file
    file = request.files.get('proof_file')
    proof_url = None
    if file:
        proof_url = save_file(file, 'shipment_proofs')

    if proof_url:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE tbl_artist_order SET shipment_proof = %s WHERE order_id = %s", (proof_url, order_id))
        conn.commit()
        cursor.close()
        conn.close()

    return jsonify({"message": "Proof uploaded", "proof_url": proof_url}), 200

# ── Admin: Mark as Delivered ──
@orders_bp.route('/deliver/<int:order_id>', methods=['PUT'])
def deliver_order(order_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE tbl_artist_order 
        SET order_status = 'delivered', delivered_date = %s
        WHERE order_id = %s
    """, (datetime.now(), order_id))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"message": "Order marked as delivered"}), 200

# ── Customer: Get My Order Tracking ──
@orders_bp.route('/customer/<int:customer_id>', methods=['GET'])
def get_customer_orders(customer_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT ao.*, p.title, p.image_url, p.price as painting_price,
               a.name as artist_name, a.email as artist_email,
               COALESCE(NULLIF(ao.pickup_address, ''), a.address) as pickup_address,
               COALESCE(NULLIF(ao.pickup_city, ''), a.city) as pickup_city,
               COALESCE(NULLIF(ao.pickup_state, ''), a.state) as pickup_state,
               COALESCE(NULLIF(ao.pickup_pincode, ''), a.pincode) as pickup_pincode
        FROM tbl_artist_order ao
        JOIN tbl_painting p ON ao.painting_id = p.painting_id
        JOIN tbl_user a ON ao.artist_id = a.user_id
        WHERE ao.customer_id = %s
        ORDER BY ao.created_at DESC
    """, (customer_id,))
    orders = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(orders)

# ── Admin: Get All Orders ──
@orders_bp.route('/all', methods=['GET'])
def get_all_orders():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT ao.*, p.title, p.image_url,
               a.name as artist_name, a.email as artist_email, a.phone as artist_phone,
               c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
               COALESCE(NULLIF(ao.pickup_address, ''), a.address) as pickup_address,
               COALESCE(NULLIF(ao.pickup_city, ''), a.city) as pickup_city,
               COALESCE(NULLIF(ao.pickup_state, ''), a.state) as pickup_state,
               COALESCE(NULLIF(ao.pickup_pincode, ''), a.pincode) as pickup_pincode
        FROM tbl_artist_order ao
        JOIN tbl_painting p ON ao.painting_id = p.painting_id
        JOIN tbl_user a ON ao.artist_id = a.user_id
        JOIN tbl_user c ON ao.customer_id = c.user_id
        ORDER BY ao.created_at DESC
    """)
    orders = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(orders)
