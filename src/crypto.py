import yfinance as yf
import json
from datetime import datetime, timedelta

# Top 100 cryptocurrency tickers on Yahoo Finance (as of now)
# You can update or trim this list if needed
crypto_tickers = [
    "BTC-USD", "ETH-USD", "BNB-USD", "SOL-USD", "XRP-USD", "ADA-USD", "DOGE-USD", "AVAX-USD",
    "TRX-USD", "DOT-USD", "LINK-USD", "MATIC-USD", "LTC-USD", "BCH-USD", "ATOM-USD", "UNI-USD",
    "ETC-USD", "ICP-USD", "FIL-USD", "XLM-USD", "APT-USD", "IMX-USD", "NEAR-USD", "HBAR-USD",
    "VET-USD", "MKR-USD", "INJ-USD", "OP-USD", "GRT-USD", "ARB-USD", "AAVE-USD", "QNT-USD",
    "SAND-USD", "RNDR-USD", "FLOW-USD", "THETA-USD", "AXS-USD", "XTZ-USD", "CHZ-USD", "EGLD-USD",
    "MANA-USD", "KAS-USD", "CFX-USD", "SNX-USD", "STX-USD", "LDO-USD", "MINA-USD", "TWT-USD",
    "KAVA-USD", "BSV-USD", "NEO-USD", "DYDX-USD", "1INCH-USD", "CAKE-USD", "COMP-USD", "CRV-USD",
    "GMT-USD", "ZIL-USD", "ENJ-USD", "BAT-USD", "NEXO-USD", "WOO-USD", "ZRX-USD", "HOT-USD",
    "DASH-USD", "KNC-USD", "RVN-USD", "CELR-USD", "OCEAN-USD", "QTUM-USD", "CELO-USD", "XEM-USD",
    "BTG-USD", "LRC-USD", "SC-USD", "STORJ-USD", "OMG-USD", "ICX-USD", "ZEN-USD", "ONT-USD",
    "POLY-USD", "ANKR-USD", "BTT-USD", "NANO-USD", "REP-USD", "CVC-USD", "WRX-USD", "SXP-USD",
    "BAL-USD", "KSM-USD", "XVG-USD", "BAND-USD", "SYS-USD", "ALICE-USD", "COTI-USD", "AR-USD",
    "SRM-USD", "PERP-USD", "CTSI-USD", "TRB-USD", "DENT-USD", "MASK-USD"
]

# Remove any accidental duplicates
crypto_tickers = list(dict.fromkeys(crypto_tickers))

# Set date range: last 1 year
end_date = datetime.today()
start_date = end_date - timedelta(days=365)

crypto_data = {}

print(f"Fetching data for {len(crypto_tickers)} cryptocurrencies...\n")

for i, ticker in enumerate(crypto_tickers, start=1):
    print(f"[{i}/{len(crypto_tickers)}] Fetching {ticker}...")
    try:
        data = yf.download(ticker, start=start_date.strftime('%Y-%m-%d'), end=end_date.strftime('%Y-%m-%d'), progress=False)
        if data.empty:
            print(f"WARNING: No data found for {ticker}. Skipping...")
            continue

        # Convert DataFrame to dictionary
        data_reset = data.reset_index()
        data_dict = data_reset.to_dict(orient="records")

        crypto_data[ticker] = {
            "Meta Data": {
                "Symbol": ticker,
                "Start Date": start_date.strftime('%Y-%m-%d'),
                "End Date": end_date.strftime('%Y-%m-%d'),
                "Data Points": len(data_dict)
            },
            "Time Series (Daily)": {
                str(row[('Date', '')].date()): {
                    "open": row[('Open', ticker)],
                    "high": row[('High', ticker)],
                    "low": row[('Low', ticker)],
                    "close": row[('Close', ticker)],
                    "volume": row[('Volume', ticker)]
                }
                for row in data_dict
            }
        }
    except Exception as e:
        print(f"ERROR: Error fetching {ticker}: {e}")
        continue

# Save to JSON file
output_filename = "crypto_data.json"
with open(output_filename, "w", encoding="utf-8") as f:
    json.dump(crypto_data, f, indent=4)

print(f"\nSUCCESS: Data for {len(crypto_data)} cryptocurrencies saved to '{output_filename}' successfully!")
