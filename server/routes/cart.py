import os
from flask import Blueprint, request, jsonify
from db import get_db_connection
import razorpay

cart_bp = Blueprint('cart', __name__)

# Load keys from environment variables
RAZORPAY_KEY_ID = os.getenv('RAZORPAY_KEY_ID', '').strip() or None
RAZORPAY_KEY_SECRET = os.getenv('RAZORPAY_KEY_SECRET', '').strip() or None

if not RAZORPAY_KEY_ID or RAZORPAY_KEY_ID == 'rzp_test_YOUR_KEY_ID':
    print("WARNING: Razorpay Keys not configured in .env")

try:
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID or "rzp_test_dummy", RAZORPAY_KEY_SECRET or "dummy"))
except Exception as e:
    print(f"Razorpay Client Init Error: {e}")
    razorpay_client = None

@cart_bp.route('/add', methods=['POST'])
def add_to_cart():
    data = request.json
    user_id = data.get('user_id')
    painting_id = data.get('painting_id')
    size = data.get('size', '12x16')
    frame = data.get('frame', 'No Frame')
    price = data.get('price')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    # Check if user has an active cart
    cursor.execute("SELECT cart_id FROM tbl_cart_master WHERE user_id = %s AND status = 'active'", (user_id,))
    cart = cursor.fetchone()

    if not cart:
        cursor.execute("INSERT INTO tbl_cart_master (user_id, status) VALUES (%s, 'active')", (user_id,))
        cart_id = cursor.lastrowid
    else:
        cart_id = cart['cart_id']

    # Check if item already exists in cart child
    cursor.execute("SELECT child_id FROM tbl_cart_child WHERE cart_id = %s AND painting_id = %s AND size = %s", 
                   (cart_id, painting_id, size))
    existing_item = cursor.fetchone()

    if existing_item:
        cursor.close()
        conn.close()
        return jsonify({"error": "This masterpiece is already in your collection (cart)."}), 400

    # Add item to cart child
    cursor.execute("INSERT INTO tbl_cart_child (cart_id, painting_id, price, size, frame) VALUES (%s, %s, %s, %s, %s)", (cart_id, painting_id, price, size, frame))
    conn.commit()
    cursor.close()
    conn.close()
    
    return jsonify({"message": "Added to cart"}), 201

@cart_bp.route('/remove', methods=['DELETE'])
def remove_from_cart():
    data = request.json
    child_id = data.get('child_id')
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("DELETE FROM tbl_cart_child WHERE child_id = %s", (child_id,))
    conn.commit()
    
    cursor.close()
    conn.close()
    
    return jsonify({"message": "Removed from cart"}), 200

@cart_bp.route('/<int:user_id>', methods=['GET'])
def get_cart(user_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    query = """
        SELECT cm.cart_id, cc.child_id, cc.size, cc.frame, p.title, p.image_url, cc.price, p.painting_id
        FROM tbl_cart_master cm
        JOIN tbl_cart_child cc ON cm.cart_id = cc.cart_id
        JOIN tbl_painting p ON cc.painting_id = p.painting_id
        WHERE cm.user_id = %s AND cm.status = 'active'
    """
    cursor.execute(query, (user_id,))
    items = cursor.fetchall()
    
    cursor.close()
    conn.close()
    return jsonify(items)

@cart_bp.route('/create-razorpay-order', methods=['POST'])
def create_razorpay_order():
    if not razorpay_client:
        return jsonify({"error": "Razorpay client not initialized. Check your .env keys."}), 500
        
    data = request.json
    amount = data.get('amount')
    
    # Create an order in Razorpay
    try:
        order_data = {
            "amount": int(amount * 100), # Amount in paise
            "currency": "INR",
            "payment_capture": "1" # Auto capture
        }
        order = razorpay_client.order.create(data=order_data)
        return jsonify({
            "order_id": order['id'],
            "razorpay_key": RAZORPAY_KEY_ID
        }), 200
    except Exception as e:
        error_msg = str(e)
        print("Razorpay API Error:", error_msg)
        return jsonify({"error": f"Razorpay API Error: {error_msg}"}), 400

@cart_bp.route('/checkout', methods=['POST'])
def checkout():
    data = request.json
    user_id = data.get('user_id')
    cart_id = data.get('cart_id')
    amount = data.get('amount')
    delivery_address = data.get('delivery_address')
    delivery_city = data.get('delivery_city', '')
    delivery_state = data.get('delivery_state', '')
    delivery_pincode = data.get('delivery_pincode', '')
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. Create Payment
    cursor.execute("INSERT INTO tbl_payment (cart_id, user_id, amount, payment_status) VALUES (%s, %s, %s, 'completed')", (cart_id, user_id, amount))
    payment_id = cursor.lastrowid
    
    # 2. Update Cart Status
    cursor.execute("UPDATE tbl_cart_master SET status = 'ordered' WHERE cart_id = %s", (cart_id,))
    
    # 3. Create Delivery Record
    cursor.execute("INSERT INTO tbl_delivery (payment_id, status, delivery_address) VALUES (%s, 'processing', %s)", (payment_id, delivery_address))

    # 4. Mark paintings as sold
    # Get all painting IDs from this cart
    cursor.execute("SELECT painting_id, price FROM tbl_cart_child WHERE cart_id = %s", (cart_id,))
    items = cursor.fetchall()
    
    for (pid, price) in items:
        # Mark painting as sold
        cursor.execute("UPDATE tbl_painting SET status = 'sold' WHERE painting_id = %s", (pid,))
        
        # Calculate Commission (e.g. 10% admin, 90% artist, 5% extra for delivery partner on total)
        admin_share = float(price) * 0.10
        artist_share = float(price) * 0.90
        delivery_share = float(price) * 0.05
        
        cursor.execute("INSERT INTO tbl_commission (payment_id, painting_id, admin_commission, artist_earnings, delivery_commission) VALUES (%s, %s, %s, %s, %s)", 
                       (payment_id, pid, admin_share, artist_share, delivery_share))

        # Create Artist Order for direct shipping — with pickup (artist) and delivery (customer) addresses
        cursor.execute("SELECT artist_id FROM tbl_painting WHERE painting_id = %s", (pid,))
        artist_row = cursor.fetchone()
        if artist_row:
            # Fetch artist's address as pickup location
            cursor.execute("SELECT address, city, state, pincode FROM tbl_user WHERE user_id = %s", (artist_row[0],))
            artist_addr = cursor.fetchone()
            pickup_address = artist_addr[0] if artist_addr and artist_addr[0] else ''
            pickup_city = artist_addr[1] if artist_addr and artist_addr[1] else ''
            pickup_state = artist_addr[2] if artist_addr and artist_addr[2] else ''
            pickup_pincode = artist_addr[3] if artist_addr and artist_addr[3] else ''

            cursor.execute("""
                INSERT INTO tbl_artist_order 
                (payment_id, painting_id, artist_id, customer_id, delivery_address, amount, order_status,
                 pickup_address, pickup_city, pickup_state, pickup_pincode,
                 delivery_city, delivery_state, delivery_pincode)
                VALUES (%s, %s, %s, %s, %s, %s, 'pending', %s, %s, %s, %s, %s, %s, %s)
            """, (payment_id, pid, artist_row[0], user_id, delivery_address, price,
                  pickup_address, pickup_city, pickup_state, pickup_pincode,
                  delivery_city, delivery_state, delivery_pincode))

    conn.commit()
    cursor.close()
    conn.close()
    
    return jsonify({"message": "Checkout successful"}), 200

@cart_bp.route('/history/<int:user_id>', methods=['GET'])
def get_order_history(user_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    # Get all payments and associated paintings with delivery partner info
    query = """
        SELECT pay.payment_id, pay.amount, pay.payment_date, pay.payment_status,
               p.title, p.image_url, cc.price, p.painting_id, cc.size, cc.frame,
               d.status as delivery_status, d.courier_details, d.updated_at as delivery_update,
               d.estimated_date, d.partner_id,
               dp.name as partner_name, dp.phone as partner_phone
        FROM tbl_payment pay
        JOIN tbl_cart_child cc ON pay.cart_id = cc.cart_id
        JOIN tbl_painting p ON cc.painting_id = p.painting_id
        LEFT JOIN tbl_delivery d ON pay.payment_id = d.payment_id
        LEFT JOIN tbl_user dp ON d.partner_id = dp.user_id
        WHERE pay.user_id = %s
        ORDER BY pay.payment_date DESC
    """
    cursor.execute(query, (user_id,))
    orders = cursor.fetchall()
    
    cursor.close()
    conn.close()
    return jsonify(orders)
