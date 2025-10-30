import json
import os
from flask import Flask, request, jsonify
import numpy as np
import requests
from flask_cors import CORS

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
DATA_DIR = os.path.dirname(os.path.abspath(__file__))

def load_json(filename):
    with open(os.path.join(DATA_DIR, filename), "r", encoding="utf-8") as f:
        return json.load(f)

crypto_data = load_json("crypto_data.json")
stock_data = load_json("stock_data.json")
metal_data = load_json("metal_data.json")
ipo_data = load_json("ipo_data.json")
nfo_data = load_json("nfo_data.json")

app = Flask(__name__)
CORS(app)
# --- Utility Functions ---

def calculate_volatility(prices):
    if len(prices) < 2:
        return 0
    returns = [(prices[i+1] - prices[i]) / prices[i] for i in range(len(prices)-1)]
    return float(np.std(returns)) * 100

def get_risk_level(volatility):
    if volatility < 5:
        return "low"
    elif volatility < 15:
        return "medium"
    else:
        return "high"

def predict_price(prices, months_ahead=12):
    # Simple linear regression for demonstration
    n = len(prices)
    x = np.arange(n)
    y = np.array(prices)
    A = np.vstack([x, np.ones(n)]).T
    m, c = np.linalg.lstsq(A, y, rcond=None)[0]
    future_x = n + months_ahead
    return float(m * future_x + c)

def gemini_recommendation(prompt):
    # Example Gemini API call (replace with your actual endpoint and key)
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent"
    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.7}
    }
    # Uncomment below and add your API key
    # response = requests.post(f"{url}?key={GEMINI_API_KEY}", headers=headers, json=payload)
    # if response.status_code == 200:
    #     return response.json()["candidates"][0]["content"]["parts"][0]["text"]
    # else:
    #     return None
    return None  # Placeholder

# --- Sector Allocation Logic ---

SECTOR_WEIGHTS = {
    "low":    {"stocks": 0.40, "metals": 0.30, "nfo": 0.15, "ipo": 0.10, "crypto": 0.05},
    "medium": {"stocks": 0.30, "metals": 0.20, "nfo": 0.15, "ipo": 0.10, "crypto": 0.25},
    "high":   {"stocks": 0.20, "metals": 0.10, "nfo": 0.10, "ipo": 0.10, "crypto": 0.50},
}

def get_top_crypto(n=3, risk_level="medium"):
    results = []
    for symbol, data in crypto_data.items():
        ts = data.get("Time Series (Daily)", {})
        prices = [v["close"] for v in ts.values() if "close" in v]
        if len(prices) < 30:
            continue
        volatility = calculate_volatility(prices[-30:])
        risk = get_risk_level(volatility)
        if risk_level == "low" and risk != "low":
            continue
        if risk_level == "medium" and risk == "high":
            continue
        pred = predict_price(prices)
        results.append({
            "symbol": symbol,
            "current_price": prices[-1],
            "predicted_price": pred,
            "volatility": volatility,
            "risk": risk
        })
    results.sort(key=lambda x: x["predicted_price"] - x["current_price"], reverse=True)
    return results[:n]

def get_top_stocks(n=3, risk_level="medium"):
    results = []
    for name, data in stock_data.items():
        ts = data.get("Time Series (Daily)", {})
        prices = [v["close"] for v in ts.values() if "close" in v]
        if len(prices) < 30:
            continue
        volatility = calculate_volatility(prices[-30:])
        risk = get_risk_level(volatility)
        if risk_level == "low" and risk != "low":
            continue
        if risk_level == "medium" and risk == "high":
            continue
        pred = predict_price(prices)
        results.append({
            "name": name,
            "current_price": prices[-1],
            "predicted_price": pred,
            "volatility": volatility,
            "risk": risk
        })
    results.sort(key=lambda x: x["predicted_price"] - x["current_price"], reverse=True)
    return results[:n]

def get_top_metals(n=2):
    results = []
    for metal, series in metal_data.items():
        prices = [v["price"] for v in series if "price" in v]
        if len(prices) < 30:
            continue
        volatility = calculate_volatility(prices[-30:])
        pred = predict_price(prices)
        results.append({
            "metal": metal,
            "current_price": prices[-1],
            "predicted_price": pred,
            "volatility": volatility
        })
    results.sort(key=lambda x: x["predicted_price"] - x["current_price"], reverse=True)
    return results[:n]

def get_top_ipos(n=2):
    # Suggest IPOs that are currently open or about to open
    results = []
    for ipo in ipo_data:
        if "Opening Date" in ipo and "Issue Price (Rs.)" in ipo:
            results.append({
                "company": ipo["Company"],
                "issue_price": ipo["Issue Price (Rs.)"],
                "open_date": ipo["Opening Date"],
                "close_date": ipo["Closing Date"],
                "url": ipo.get("Company URL", "")
            })
    return results[:n]

def get_top_nfos(n=2):
    results = []
    for nfo in nfo_data:
        results.append({
            "scheme_name": nfo["Scheme Name"],
            "fund_house": nfo["Fund House"],
            "min_amount": nfo["Minimum Subscription Amount"],
            "category": nfo["Scheme Category"],
            "url": nfo.get("For Further Details Please Visit Website", "")
        })
    return results[:n]

# --- Main Recommendation Endpoint ---

@app.route("/api/recommendations", methods=["POST"])
def recommend():
    try:
        req = request.json
        investment = float(req.get("investment", 100000))
        risk_level = req.get("risk_level", "medium")
        goal = req.get("goal", "growth")  # Optional: can be used for Gemini prompt

        sector_weights = SECTOR_WEIGHTS.get(risk_level, SECTOR_WEIGHTS["medium"])
        allocation = {sector: round(investment * weight, 2) for sector, weight in sector_weights.items()}

        # Get top picks per sector
        crypto_picks = get_top_crypto(risk_level=risk_level)
        stock_picks = get_top_stocks(risk_level=risk_level)
        metal_picks = get_top_metals()
        ipo_picks = get_top_ipos()
        nfo_picks = get_top_nfos()

        # Optionally, get Gemini AI recommendation
        gemini_text = None
        # prompt = f"Suggest an optimal investment portfolio for ₹{investment} with {risk_level} risk and goal: {goal} using stocks, crypto, metals, IPOs, and NFOs."
        # gemini_text = gemini_recommendation(prompt)

        response = {
            "status": "success",
            "allocation": allocation,
            "crypto": crypto_picks,
            "stocks": stock_picks,
            "metals": metal_picks,
            "ipos": ipo_picks,
            "nfos": nfo_picks,
            # "gemini_advice" key is removed from here
        }
        
        # ** FIX: Only add gemini_advice to the response if it's not None **
        if gemini_text:
            response["gemini_advice"] = gemini_text
            
        return jsonify(response)
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

if __name__ == "__main__":
    app.run(debug=True)