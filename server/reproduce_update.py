import requests
import json

BASE_URL = "http://127.0.0.1:5000/api"

def test_update():
    # 1. Login to get user ID (if we have a user)
    # Since we might not know credentials, let's try to update a hypothetical user ID 1 directly.
    # If the user doesn't exist, it should still return 200 (database updates 0 rows) OR 
    # if my code checks for existence, it might behave differently. 
    # But checking for 500 or CORS error is the goal.
    
    print("Testing PUT /api/auth/update-profile...")
    
    payload = {
        "user_id": 1,
        "name": "Test Update",
        "phone": "1234567890",
        "bio": "Test Bio",
        "profile_image": "https://example.com/image.jpg"
    }
    
    try:
        response = requests.put(f"{BASE_URL}/auth/update-profile", json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response Headers: {response.headers}")
        print(f"Response Body: {response.text}")
        
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == "__main__":
    test_update()
