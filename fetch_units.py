# Run: pip install requests beautifulsoup4 && python fetch_units.py
import json, time, requests
from bs4 import BeautifulSoup

API = "https://battlecats.miraheze.org/w/api.php"
HEADERS = {"User-Agent": "CatBasePlanner/0.1 (put-your-email-here)"}
units = []
for title in open("titles.txt", encoding="utf-8").read().split("\n"):
    if not title.strip():
        continue
    r = requests.get(API, headers=HEADERS, timeout=30, params={
        "action": "parse", "page": title, "prop": "text",
        "redirects": 1, "format": "json", "formatversion": 2})
    r.raise_for_status()
    data = r.json()
    if "error" in data:
        print("Skipped", title, data["error"]["info"]); continue
    soup = BeautifulSoup(data["parse"]["text"], "html.parser")
    for tag in soup(["script", "style", "img", "iframe", "sup"]):
        tag.decompose()
    for tag in soup.find_all(True):
        keep = {k: v for k, v in tag.attrs.items() if k in ("colspan", "rowspan")}
        tag.attrs = keep
    real = data["parse"]["title"]
    units.append({"title": real, "html": str(soup),
                  "url": "https://battlecats.miraheze.org/wiki/" + real.replace(" ", "_")})
    print("Got", real)
    time.sleep(2)  # be gentle with the wiki
json.dump(units, open("units.json", "w", encoding="utf-8"))
