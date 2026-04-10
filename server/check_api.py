
import requests
try:
    response = requests.get('http://localhost:5000/api/paintings/')
    data = response.json()
    for p in data:
        if 'seashells' in p['title'].lower():
            print("Image URL:", p['image_url'])
            print("Full Obj:", p)
except Exception as e:
    print("Error:", e)
