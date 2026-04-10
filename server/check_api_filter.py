
import requests
try:
    # Check filtering by category_id=3
    response = requests.get('http://localhost:5000/api/paintings/?category_id=3')
    data = response.json()
    print(f"Paintings in Category 3: {len(data)}")
    found = False
    for p in data:
        if 'seashells' in p['title'].lower():
            found = True
            print("Found in Category 3 filter!")
    if not found:
        print("NOT found in Category 3 filter.")

    # Check filtering by another category (e.g. 1) to ensure it's NOT there
    response2 = requests.get('http://localhost:5000/api/paintings/?category_id=1')
    data2 = response2.json()
    for p in data2:
        if 'seashells' in p['title'].lower():
            print("Found in Category 1 filter (Unexpected!)")

except Exception as e:
    print("Error:", e)
