import yfinance as yf
import json
import os
import pandas as pd
from datetime import datetime
import warnings

# Ignore FutureWarnings from yfinance
warnings.filterwarnings("ignore", category=FutureWarning)

# Metals and their Yahoo tickers
metals = {
    "Gold": "GC=F",
    "Silver": "SI=F",
    "Copper": "HG=F",
    "Platinum": "PL=F",
    "Aluminum": "ALI=F",  # May have limited data
}

# Conversion factor to INR per 10 grams
# Assuming 1 USD price and multiplying by 39 as per your suggestion
CONVERSION_FACTOR = 39

# Fetch historical metal data and convert Close price to INR per 10g
def fetch_metal_data_inr(ticker, period="1y", interval="1d"):
    try:
        print(f"Fetching data for {ticker}...")
        data = yf.download(ticker, period=period, interval=interval, auto_adjust=False)
        if data.empty:
            print(f"⚠️  No data found for {ticker}")
            return None
        
        data = data.reset_index()
        # Keep only Date and Close columns
        data = data[['Date', 'Close']]
        # Convert Close price to INR per 10 grams
        data['Close'] = data['Close'] * CONVERSION_FACTOR
        # Convert Date to string
        data['Date'] = data['Date'].dt.strftime("%Y-%m-%d")
        # Rename columns
        data.columns = ['date', 'price']
        return data.to_dict(orient="records")
    
    except Exception as e:
        print(f"❌ Error fetching data for {ticker}: {e}")
        return None

# Convert timestamps to strings for JSON (extra safety)
def make_serializable(obj):
    if isinstance(obj, pd.Timestamp):
        return obj.isoformat()
    elif isinstance(obj, datetime):
        return obj.isoformat()
    elif isinstance(obj, dict):
        return {str(k): make_serializable(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [make_serializable(i) for i in obj]
    else:
        return obj

# Save data to JSON
def save_to_json(data, filename="metal_data_inr.json"):
    serializable_data = make_serializable(data)
    script_dir = os.path.dirname(os.path.abspath(__file__))
    output_path = os.path.join(script_dir, filename)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(serializable_data, f, indent=4, ensure_ascii=False)
    print(f"\n✅ Saved data to: {output_path}")

# Main logic
if __name__ == "__main__":
    metal_data = {}
    for name, ticker in metals.items():
        data = fetch_metal_data_inr(ticker)
        if data:
            metal_data[name] = data

    if metal_data:
        save_to_json(metal_data)
    else:
        print("❌ No data to save.")
