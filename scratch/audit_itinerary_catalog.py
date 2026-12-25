import re, json

p = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\itineraryCatalog.ts"
with open(p, "r", encoding="utf-8") as f:
    text = f.read()

# Extract the JSON object inside ITINERARY_CATALOG
m = re.search(r"export const ITINERARY_CATALOG:\s*Record<string,\s*ItineraryPackageData>\s*=\s*(\{.*\});\s*\n\s*const ALIAS_MAP", text, re.S)
if not m:
    print("Could not extract ITINERARY_CATALOG")
    exit(1)

cat = json.loads(m.group(1))
print(f"Total entries in ITINERARY_CATALOG: {len(cat)}")

for slug, entry in cat.items():
    days = entry.get("itineraryDays", [])
    raw_title = entry.get("rawTitle", "")
    seo_title = entry.get("seoTitle", "")
    why = entry.get("whyChoose", "")
    overview = entry.get("overview", "")
    inc = entry.get("inclusions", [])
    exc = entry.get("exclusions", [])
    
    # Check issues
    has_hyperlink = "HYPERLINK" in (why + overview + json.dumps(inc) + json.dumps(exc) + json.dumps(days))
    has_bad_day = [d.get("title", "") for d in days if re.search(r"Day\s*\d+:\s*[-–\d\s]+$|Night\s*\d|Day\s*0*1\b", d.get("title", ""), re.I)]
    day1_count = sum(1 for d in days if re.search(r"\bDay\s*0*1\b", d.get("title", ""), re.I))
    has_pricing_in_inc = [x for x in inc + exc if re.search(r"\$\d|pax|per person|Approx Cost|Upgrade|Cost \(USD\)", x, re.I)]
    print(f"- {slug:35s} | raw={raw_title!r:25s} | days={len(days):2d} | day1_cnt={day1_count} | HYPERLINK={has_hyperlink} | price_in_inc={len(has_pricing_in_inc)}")
    if has_bad_day and len(has_bad_day) <= 6:
        print(f"    sample day titles: {has_bad_day}")
