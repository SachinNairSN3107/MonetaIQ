import requests
from bs4 import BeautifulSoup
import json

BASE = "https://www.amfiindia.com"
NFO_URL = BASE + "/research-information/new-fund-offers"
AJAX_URL = BASE + "/research-information/new-fund-offers?action=newfundoffer&controller=Modules&Length=7"

sess = requests.Session()
sess.headers.update({
    "User-Agent": "Mozilla/5.0",
    "Referer": NFO_URL,
    "X-Requested-With": "XMLHttpRequest",
    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
})

# 1. Load the initial NFO page
resp = sess.get(NFO_URL)
soup = BeautifulSoup(resp.content, "html.parser")

results = []

# 2. Find all schemes
for fund_li in soup.select(".newfund-off-lft > ul.lft-nav-accord > li"):
    fund_house = fund_li.find("a").get_text(strip=True)
    parent_id = fund_li.find("a")["id"]  # e.g. P_80

    for scheme in fund_li.select("ul.sub-menu > li > a"):
        scheme_name = scheme.text.strip()
        child_id = scheme["id"]  # e.g. C_14296

        print(f"Fetching details for: {scheme_name} ({child_id})")

        # 3. POST form data (mimic actual form submit)
        data = {
            "action": "newfundoffer",
            "controller": "Modules",
            "Length": "7",
            "PId": parent_id,
            "CId": child_id
        }

        res = sess.post(AJAX_URL, data=data)
        res.raise_for_status()

        soup2 = BeautifulSoup(res.content, "html.parser")
        table = soup2.find("table", class_="new-fund-tble")

        if not table:
            print(f"  → No details for {scheme_name}")
            continue

        scheme_data = {
            "Fund House": fund_house,
            "Scheme Name": scheme_name
        }

        for row in table.find_all("tr"):
            cols = row.find_all("td")
            if len(cols) == 2:
                key = cols[0].get_text(strip=True)
                value = cols[1].get_text(strip=True)
                scheme_data[key] = value

        results.append(scheme_data)

# 4. Save the data
with open("nfo_data.json", "w", encoding="utf-8") as f:
    json.dump(results, f, indent=4, ensure_ascii=False)

print(f"\n✅ Saved details for {len(results)} schemes to nfo_data.json")
