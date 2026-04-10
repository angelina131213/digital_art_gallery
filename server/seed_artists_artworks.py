import mysql.connector
from werkzeug.security import generate_password_hash
from db import get_db_connection
import random

def seed_artists_and_artworks():
    """Seed the database with sample artists and their artworks"""
    conn = get_db_connection()
    if not conn:
        print("Failed to connect to database")
        return
    
    try:
        cursor = conn.cursor()
        
        # Sample artists data
        artists = [
            {
                'name': 'Emily Chen',
                'email': 'emily.chen@artgallery.com',
                'password': 'artist123',
                'phone': '1234567890',
                'bio': 'Contemporary artist specializing in abstract expressionism and modern interpretations.'
            },
            {
                'name': 'Marcus Thompson',
                'email': 'marcus.t@artgallery.com',
                'password': 'artist123',
                'phone': '1234567891',
                'bio': 'Nature enthusiast capturing the beauty of landscapes and wildlife through vibrant paintings.'
            },
            {
                'name': 'Sofia Rodriguez',
                'email': 'sofia.r@artgallery.com',
                'password': 'artist123',
                'phone': '1234567892',
                'bio': 'Portrait artist with a focus on realistic and character-driven works.'
            },
            {
                'name': 'David Park',
                'email': 'david.park@artgallery.com',
                'password': 'artist123',
                'phone': '1234567893',
                'bio': 'Modern art creator blending pop art and minimalism in unique ways.'
            },
            {
                'name': 'Aisha Patel',
                'email': 'aisha.patel@artgallery.com',
                'password': 'artist123',
                'phone': '1234567894',
                'bio': 'Abstract artist exploring color fields and geometric patterns.'
            }
        ]
        
        artist_ids = []
        
        # Insert artists
        for artist in artists:
            hashed_password = generate_password_hash(artist['password'])
            cursor.execute("""
                INSERT INTO tbl_user (name, email, password, phone, user_type, bio, status)
                VALUES (%s, %s, %s, %s, 'artist', %s, 'active')
            """, (artist['name'], artist['email'], hashed_password, artist['phone'], artist['bio']))
            artist_ids.append(cursor.lastrowid)
            print(f"✅ Added artist: {artist['name']}")
        
        # Get categories and subcategories
        cursor.execute("SELECT category_id, category_name FROM tbl_category")
        categories = {cat[1]: cat[0] for cat in cursor.fetchall()}
        
        cursor.execute("SELECT subcategory_id, category_id, subcategory_name FROM tbl_subcategory")
        subcategories = cursor.fetchall()
        
        # Sample artworks
        artworks = [
            # Modern Art
            {'title': 'Urban Dreams', 'artist_idx': 3, 'category': 'Modern Art', 'subcategory': 'Contemporary', 'price': 1200.00, 'description': 'A stunning contemporary piece capturing the essence of urban life.'},
            {'title': 'Pop Culture Fusion', 'artist_idx': 3, 'category': 'Modern Art', 'subcategory': 'Pop Art', 'price': 950.00, 'description': 'Vibrant colors and bold patterns celebrating modern pop culture.'},
            {'title': 'Minimal Essence', 'artist_idx': 3, 'category': 'Modern Art', 'subcategory': 'Minimalism', 'price': 800.00, 'description': 'Clean lines and subtle tones in a minimalist masterpiece.'},
            {'title': 'Cubist Vision', 'artist_idx': 0, 'category': 'Modern Art', 'subcategory': 'Cubism', 'price': 1500.00, 'description': 'Geometric shapes and abstract forms in cubist style.'},
            
            # Abstract
            {'title': 'Geometric Harmony', 'artist_idx': 4, 'category': 'Abstract', 'subcategory': 'Geometric Abstract', 'price': 1100.00, 'description': 'Perfect balance of shapes and colors in geometric abstraction.'},
            {'title': 'Color Field Dreams', 'artist_idx': 4, 'category': 'Abstract', 'subcategory': 'Color Field', 'price': 1300.00, 'description': 'Expansive fields of color creating emotional depth.'},
            {'title': 'Expressive Chaos', 'artist_idx': 0, 'category': 'Abstract', 'subcategory': 'Abstract Expressionism', 'price': 1600.00, 'description': 'Raw emotion expressed through bold brushstrokes and colors.'},
            {'title': 'Fluid Motion', 'artist_idx': 4, 'category': 'Abstract', 'subcategory': 'Fluid / Pour Art', 'price': 900.00, 'description': 'Mesmerizing pour painting with flowing organic patterns.'},
            {'title': 'Monochrome Abstract', 'artist_idx': 0, 'category': 'Abstract', 'subcategory': 'Black & White Abstract', 'price': 850.00, 'description': 'Powerful black and white abstract composition.'},
            
            # Nature
            {'title': 'Mountain Majesty', 'artist_idx': 1, 'category': 'Nature', 'subcategory': 'Mountains & Valleys', 'price': 1400.00, 'description': 'Breathtaking mountain landscape with dramatic lighting.'},
            {'title': 'Forest Serenity', 'artist_idx': 1, 'category': 'Nature', 'subcategory': 'Forest & Trees', 'price': 1000.00, 'description': 'Peaceful forest scene with dappled sunlight through trees.'},
            {'title': 'Ocean Waves', 'artist_idx': 1, 'category': 'Nature', 'subcategory': 'Seascapes / Ocean', 'price': 1250.00, 'description': 'Dynamic seascape capturing the power of ocean waves.'},
            {'title': 'Wildflower Meadow', 'artist_idx': 1, 'category': 'Nature', 'subcategory': 'Flowers & Botanicals', 'price': 750.00, 'description': 'Colorful wildflowers in a sun-drenched meadow.'},
            {'title': 'Wildlife in Motion', 'artist_idx': 1, 'category': 'Nature', 'subcategory': 'Wildlife', 'price': 1350.00, 'description': 'Majestic wildlife captured in their natural habitat.'},
            {'title': 'Golden Sunset', 'artist_idx': 1, 'category': 'Nature', 'subcategory': 'Sunrise & Sunset', 'price': 1100.00, 'description': 'Stunning sunset with warm golden hues across the sky.'},
            
            # Portrait
            {'title': 'Classic Beauty', 'artist_idx': 2, 'category': 'Portrait', 'subcategory': 'Classic Portrait', 'price': 1800.00, 'description': 'Timeless portrait in classical style with fine details.'},
            {'title': 'Modern Face', 'artist_idx': 2, 'category': 'Portrait', 'subcategory': 'Modern Portrait', 'price': 1400.00, 'description': 'Contemporary portrait with bold colors and modern techniques.'},
            {'title': 'Photorealistic Portrait', 'artist_idx': 2, 'category': 'Portrait', 'subcategory': 'Realistic Portrait', 'price': 2000.00, 'description': 'Incredibly detailed realistic portrait capturing every nuance.'},
            {'title': 'Pencil Sketch Study', 'artist_idx': 2, 'category': 'Portrait', 'subcategory': 'Sketch / Pencil Portrait', 'price': 600.00, 'description': 'Detailed pencil sketch with masterful shading.'},
            {'title': 'Character Study', 'artist_idx': 2, 'category': 'Portrait', 'subcategory': 'Character Portrait', 'price': 1200.00, 'description': 'Expressive character portrait revealing inner personality.'},
        ]
        
        # Insert artworks
        for artwork in artworks:
            category_id = categories.get(artwork['category'])
            
            # Find matching subcategory
            subcategory_id = None
            for sub in subcategories:
                if sub[1] == category_id and sub[2] == artwork['subcategory']:
                    subcategory_id = sub[0]
                    break
            
            if category_id and subcategory_id:
                artist_id = artist_ids[artwork['artist_idx']]
                
                cursor.execute("""
                    INSERT INTO tbl_painting 
                    (artist_id, category_id, subcategory_id, title, description, price, 
                     image_url, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, 'approved')
                """, (
                    artist_id,
                    category_id,
                    subcategory_id,
                    artwork['title'],
                    artwork['description'],
                    artwork['price'],
                    f"https://picsum.photos/800/600?random={random.randint(1, 1000)}"
                ))
                print(f"✅ Added artwork: {artwork['title']} by artist ID {artist_id}")
        
        conn.commit()
        print("\n" + "="*60)
        print(f"🎨 Successfully seeded {len(artists)} artists and {len(artworks)} artworks!")
        print("="*60)
        
        # Display summary
        cursor.execute("SELECT COUNT(*) FROM tbl_user WHERE user_type = 'artist'")
        artist_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM tbl_painting")
        painting_count = cursor.fetchone()[0]
        
        print(f"\n📊 Database Summary:")
        print(f"   Artists: {artist_count}")
        print(f"   Paintings: {painting_count}")
        print(f"\n🔐 Artist Login Credentials:")
        print(f"   Email: [artist_email]")
        print(f"   Password: artist123")
        
    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        conn.rollback()
    finally:
        cursor.close()
        conn.close()

if __name__ == '__main__':
    seed_artists_and_artworks()
