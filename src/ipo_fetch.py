import requests
import json
import os

def fetch_ipo_data():
    url = "https://webnodejs.chittorgarh.com/cloud/report/data-read/82/1/8/2025/2025-26/0/all/0?search=&v=21-22"
    headers = {
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/json, text/plain, */*",
        "Origin": "https://www.chittorgarh.com",
        "Referer": "https://www.chittorgarh.com/"
    }

    try:
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        print(f"Failed to fetch IPO data: {e}")
        return None

def save_to_json(data, filename="ipo_data.json"):
    script_dir = os.path.dirname(os.path.abspath(__file__))
    filepath = os.path.join(script_dir, filename)

    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4, ensure_ascii=False)
    print(f"✅ Saved IPO data to {filepath}")

def main():
    print("Fetching IPO data...")
    ipo_data = fetch_ipo_data()
    if ipo_data:
        save_to_json(ipo_data)
    else:
        print("No IPO data found.")

if __name__ == "__main__":
    main()
