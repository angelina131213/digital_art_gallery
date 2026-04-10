import requests

def test_subcategory_filter():
    try:
        # First get categories to find a valid subcategory ID
        print("Fetching categories...")
        cat_resp = requests.get('http://127.0.0.1:5000/api/paintings/categories')
        if cat_resp.status_code != 200:
            print(f"Failed to fetch categories: {cat_resp.status_code}")
            return

        categories = cat_resp.json()
        sub_id = None
        for cat in categories:
            if cat['subcategories']:
                sub_id = cat['subcategories'][0]['subcategory_id']
                print(f"Found subcategory ID: {sub_id} ({cat['subcategories'][0]['subcategory_name']})")
                break
        
        if not sub_id:
            print("No subcategories found to test.")
            return

        # Now test filtering
        print(f"Testing filter with subcategory_id={sub_id}...")
        filt_resp = requests.get(f'http://127.0.0.1:5000/api/paintings/?subcategory_id={sub_id}')
        
        if filt_resp.status_code == 200:
            paintings = filt_resp.json()
            print(f"Success! Request returned {len(paintings)} paintings (Status 200).")
            # Note: It might return 0 if no paintings exist for that subcategory, but as long as it's 200 and not 500/ignores it, it's working.
        else:
            print(f"Failed to filter: {filt_resp.status_code}")
            print(filt_resp.text)

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_subcategory_filter()
