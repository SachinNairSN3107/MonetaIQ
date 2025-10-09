#!/usr/bin/env python3
import json
import os
import time
import sys
from mftool import Mftool

def fetch_all_scheme_details():
    mf = Mftool()
    print("Fetching all scheme codes...")
    try:
        all_scheme_codes = mf.get_scheme_codes()  # {scheme_code: scheme_name}
    except Exception as e:
        print(f"Error fetching scheme codes: {e}", file=sys.stderr)
        sys.exit(1)
    
    all_data = {}

    print(f"Total schemes to fetch: {len(all_scheme_codes)}")
    for i, scheme_code in enumerate(all_scheme_codes.keys(), start=1):
        try:
            details = mf.get_scheme_details(scheme_code)
            if details:  # skip if API returns None or empty
                all_data[scheme_code] = details
            else:
                print(f"[{i}] Skipping scheme {scheme_code} - no details returned")
        except Exception as e:
            print(f"[{i}] Error fetching details for {scheme_code}: {e}", file=sys.stderr)

        time.sleep(1)  # Be respectful to the server

        # Optional: show progress every 50
        if i % 50 == 0:
            print(f"Fetched {i} schemes...")

    return all_data

def save_to_json(data, filename="all_mf_details.json"):
    script_dir = os.path.dirname(os.path.abspath(__file__))
    filepath = os.path.join(script_dir, filename)
    
    try:
        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=4)
        print(f"Saved {len(data)} schemes to {filepath}")
    except Exception as e:
        print(f"Error saving JSON file: {e}", file=sys.stderr)
        sys.exit(1)

def main():
    print("Starting Mutual Fund data extraction...")
    all_scheme_data = fetch_all_scheme_details()
    print("Saving to JSON...")
    save_to_json(all_scheme_data)

if __name__ == "__main__":
    main()
