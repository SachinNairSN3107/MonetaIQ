import yfinance as yf
import json
from datetime import datetime, timedelta
import time

OUTPUT_FILE = "stock_data.json"

# Mapping: Company Name → Yahoo Finance Ticker
company_tickers = {
    "Reliance Industries Ltd": "RELIANCE.BO",
    "HDFC Bank Ltd": "HDFCBANK.BO",
    "Tata Consultancy Services Ltd": "TCS.BO",
    "ICICI Bank Ltd": "ICICIBANK.BO",
    "Infosys Ltd": "INFY.BO",
    "Hindustan Unilever Ltd": "HINDUNILVR.BO",
    "State Bank of India": "SBIN.BO",
    "Bharti Airtel Ltd": "BHARTIARTL.BO",
    "Kotak Mahindra Bank Ltd": "KOTAKBANK.BO",
    "ITC Ltd": "ITC.BO",
    "Larsen & Toubro Ltd": "LT.BO",
    "Bajaj Finance Ltd": "BAJFINANCE.BO",
    "Axis Bank Ltd": "AXISBANK.BO",
    "HCL Technologies Ltd": "HCLTECH.BO",
    "Maruti Suzuki India Ltd": "MARUTI.BO",
    "Sun Pharmaceutical Industries Ltd": "SUNPHARMA.BO",
    "UltraTech Cement Ltd": "ULTRACEMCO.BO",
    "Adani Enterprises Ltd": "ADANIENT.BO",
    "Tata Motors Ltd": "TATAMOTORS.BO",
    "Asian Paints Ltd": "ASIANPAINT.BO",
    "Nestle India Ltd": "NESTLEIND.BO",
    "Adani Ports and SEZ Ltd": "ADANIPORTS.BO",
    "Bajaj Finserv Ltd": "BAJAJFINSV.BO",
    "Titan Company Ltd": "TITAN.BO",
    "Wipro Ltd": "WIPRO.BO",
    "NTPC Ltd": "NTPC.BO",
    "Power Grid Corporation of India Ltd": "POWERGRID.BO",
    "JSW Steel Ltd": "JSWSTEEL.BO",
    "Coal India Ltd": "COALINDIA.BO",
    "Tata Steel Ltd": "TATASTEEL.BO",
    "Mahindra & Mahindra Ltd": "M&M.BO",
    "Oil & Natural Gas Corporation Ltd": "ONGC.BO",
    "HDFC Life Insurance Company Ltd": "HDFCLIFE.BO",
    "SBI Life Insurance Company Ltd": "SBILIFE.BO",
    "Divis Laboratories Ltd": "DIVISLAB.BO",
    "Tech Mahindra Ltd": "TECHM.BO",
    "Grasim Industries Ltd": "GRASIM.BO",
    "Bharat Petroleum Corporation Ltd": "BPCL.BO",
    "Cipla Ltd": "CIPLA.BO",
    "Adani Green Energy Ltd": "ADANIGREEN.BO",
    "Adani Energy Solutions Ltd": "ADANIENSOL.BO",
    "Dr Reddy's Laboratories Ltd": "DRREDDY.BO",
    "Eicher Motors Ltd": "EICHERMOT.BO",
    "Bajaj Auto Ltd": "BAJAJ-AUTO.BO",
    "Hero MotoCorp Ltd": "HEROMOTOCO.BO",
    "Hindalco Industries Ltd": "HINDALCO.BO",
    "Britannia Industries Ltd": "BRITANNIA.BO",
    "IndusInd Bank Ltd": "INDUSINDBK.BO",
    "UPL Ltd": "UPL.BO",
    "Shree Cement Ltd": "SHREECEM.BO",
    "DLF Ltd": "DLF.BO",
    "Tata Power Company Ltd": "TATAPOWER.BO",
    "Pidilite Industries Ltd": "PIDILITIND.BO",
    "Godrej Consumer Products Ltd": "GODREJCP.BO",
    "Coforge Ltd": "COFORGE.BO",
    "ICICI Prudential Life Insurance": "ICICIPRULI.BO",
    "Hindustan Aeronautics Ltd": "HAL.BO",
    "Siemens Ltd": "SIEMENS.BO",
    "Ambuja Cements Ltd": "AMBUJACEM.BO",
    "LTIMindtree Ltd": "LTIM.BO",
    "Bosch Ltd": "BOSCHLTD.BO",
    "Torrent Pharmaceuticals Ltd": "TORNTPHARM.BO",
    "Tata Consumer Products Ltd": "TATACONSUM.BO",
    "Zee Entertainment Enterprises Ltd": "ZEEL.BO",
    "United Spirits Ltd": "MCDOWELL-N.BO",
    "Bandhan Bank Ltd": "BANDHANBNK.BO",
    "Adani Total Gas Ltd": "ATGL.BO",
    "Cholamandalam Investment & Finance": "CHOLAFIN.BO",
    "Punjab National Bank": "PNB.BO",
    "Union Bank of India": "UNIONBANK.BO",
    "Canara Bank": "CANBK.BO",
    "Bank of Baroda": "BANKBARODA.BO",
    "Indian Oil Corporation Ltd": "IOC.BO",
    "Muthoot Finance Ltd": "MUTHOOTFIN.BO",
    "TVS Motor Company Ltd": "TVSMOTOR.BO",
    "Apollo Hospitals Enterprise Ltd": "APOLLOHOSP.BO",
    "DLF Ltd": "DLF.BO",
    "ABB India Ltd": "ABB.BO",
    "Cummins India Ltd": "CUMMINSIND.BO",
    "GAIL (India) Ltd": "GAIL.BO",
    "Lodha Developers Ltd": "LODHA.BO",
    "Polycab India Ltd": "POLYCAB.BO",
    "Trent Ltd": "TRENT.BO",
    "Indian Hotels Company Ltd": "INDHOTEL.BO",
    "Shriram Finance Ltd": "SHRIRAMFIN.BO",
    "Bharat Electronics Ltd": "BEL.BO",
    "Hindustan Zinc Ltd": "HINDZINC.BO",
    "Zomato Ltd": "ZOMATO.BO",
    "One 97 Communications Ltd": "PAYTM.BO",
    "Delhivery Ltd": "DELHIVERY.BO",
    "Adani Wilmar Ltd": "AWL.BO",
    "Jindal Steel & Power Ltd": "JINDALSTEL.BO",
    "Gujarat Gas Ltd": "GUJGASLTD.BO",
    "REC Ltd": "RECLTD.BO",
    "Power Finance Corporation Ltd": "PFC.BO",
    "LIC Housing Finance Ltd": "LICHSGFIN.BO",
    "Container Corporation of India Ltd": "CONCOR.BO",
    "Colgate-Palmolive (India) Ltd": "COLPAL.BO",
    "ABBOTT India Ltd": "ABBOTINDIA.BO",
    "Marico Ltd": "MARICO.BO",
    "DLF Ltd": "DLF.BO",
    "Vodafone Idea Ltd": "IDEA.BO",
    "Manappuram Finance Ltd": "MANAPPURAM.BO",
    "Torrent Power Ltd": "TORNTPOWER.BO",
    "Godrej Properties Ltd": "GODREJPROP.BO"
}

start_date = datetime.now() - timedelta(days=365)
end_date = datetime.now()

all_stock_data = {}
failed = []

for idx, (name, symbol) in enumerate(company_tickers.items(), start=1):
    print(f"[{idx}/{len(company_tickers)}] Fetching {name} ({symbol})...")
    try:
        ticker = yf.Ticker(symbol)
        df = ticker.history(start=start_date, end=end_date, interval="1d")

        if df.empty:
            print(f"⚠️ No data for {name} ({symbol}) — skipping")
            failed.append(name)
            continue

        stock_dict = {
            date.strftime("%Y-%m-%d"): {
                "open": float(row["Open"]),
                "high": float(row["High"]),
                "low": float(row["Low"]),
                "close": float(row["Close"]),
                "volume": int(row["Volume"])
            }
            for date, row in df.iterrows()
        }

        all_stock_data[name] = {
            "Meta Data": {
                "Symbol": symbol,
                "Start Date": start_date.strftime("%Y-%m-%d"),
                "End Date": end_date.strftime("%Y-%m-%d"),
                "Data Points": len(stock_dict)
            },
            "Time Series (Daily)": stock_dict
        }

    except Exception as e:
        print(f"❌ Error fetching {name}: {e}")
        failed.append(name)

    time.sleep(1)  # avoid throttling

with open(OUTPUT_FILE, "w") as f:
    json.dump(all_stock_data, f, indent=4)

print(f"\n✅ Saved {len(all_stock_data)} companies to {OUTPUT_FILE}")
if failed:
    print(f"⚠️ Failed for {len(failed)} companies:")
    for f_name in failed:
        print("   -", f_name)
