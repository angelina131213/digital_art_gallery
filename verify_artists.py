import requests
import json
import time

URL = "http://127.0.0.1:5000/api/artists/"

# Wait a moment for auto-reload if needed
time.sleep(2)

try:
    print(f"Sending GET request to {URL}...")
    response = requests.get(URL)
    print(f"Status Code: {response.status_code}")
    
    if response.status_code == 200:
        artists = response.json()
        print(f"Found {len(artists)} artists.")
        for artist in artists:
            print(f"- {artist['name']} (Type: Artist)")
    else:
        print("Response JSON:")
        print(json.dumps(response.json(), indent=2))
        
except Exception as e:
    print(f"Request failed: {e}")
