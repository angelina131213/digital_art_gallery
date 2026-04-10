from flask import Flask, jsonify, request
from flask_cors import CORS
import os
from dotenv import load_dotenv

load_dotenv(override=True)

# Import blueprints
from routes.auth import auth_bp
from routes.paintings import paintings_bp
from routes.cart import cart_bp
from routes.admin import admin_bp
from routes.home import home_bp
from routes.artists import artists_bp
from routes.delivery import delivery_bp

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'uploads')
CORS(app) # Enable CORS for all routes

def save_file(file, subfolder):
    if not file: return None
    filename = file.filename
    # Simple sanitization
    filename = "".join([c for c in filename if c.isalpha() or c.isdigit() or c in ('.', '_', '-')]).rstrip()
    if not filename: return None
    
    # Unique filename to prevent overwrites
    import uuid
    unique_name = f"{uuid.uuid4().hex}_{filename}"
    
    path = os.path.join(app.config['UPLOAD_FOLDER'], subfolder, unique_name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    file.save(path)
    
    # Return relative URL
    return f"http://127.0.0.1:5000/static/uploads/{subfolder}/{unique_name}"

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(paintings_bp, url_prefix='/api/paintings')
app.register_blueprint(cart_bp, url_prefix='/api/cart')
app.register_blueprint(admin_bp, url_prefix='/api/admin')
app.register_blueprint(home_bp, url_prefix='/api/home')
app.register_blueprint(artists_bp, url_prefix='/api/artists')
app.register_blueprint(delivery_bp, url_prefix='/api/delivery')
from routes.feedback import feedback_bp
app.register_blueprint(feedback_bp, url_prefix='/api/feedback')
from routes.orders import orders_bp
app.register_blueprint(orders_bp, url_prefix='/api/orders')

@app.route('/')
def index():
    return "Online Painting Store API is running..."

if __name__ == '__main__':
    app.run(debug=True, port=5000)
