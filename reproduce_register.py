import requests
import json
import time

URL = "http://127.0.0.1:5000/api/auth/register"

data = {
    "name": "Jiby Chacko",
    "email": "jibychacko79@gmail.com",
    "phone": "8301099070",
    "password": "password123", # Masked in user output, using dummy
    "user_type": "artist",
    "bio": "i paint anything that catches my eye",
    "profile_image": "https://example.com/image.jpg"
}

# Wait for server to start if just launched
time.sleep(2)

try:
    print(f"Sending POST request to {URL}...")
    response = requests.post(URL, json=data)
    print(f"Status Code: {response.status_code}")
    print("Response JSON:")
    print(json.dumps(response.json(), indent=2))
except Exception as e:
    print(f"Request failed: {e}")
