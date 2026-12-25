import re, json

p = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\itineraryCatalog.ts"
with open(p, "r", encoding="utf-8") as f:
    full_text = f.read()

m = re.search(
    r"^(.*?export const ITINERARY_CATALOG:\s*Record<string,\s*ItineraryPackageData>\s*=\s*)(\{.*\})(;\s*\n\s*const ALIAS_MAP.*)$",
    full_text,
    re.S,
)
if not m:
    raise RuntimeError("Could not parse ITINERARY_CATALOG boundaries")

prefix, json_blob, suffix = m.group(1), m.group(2), m.group(3)
cat = json.loads(json_blob)

CLEAN_TITLES = {
    "abc-north": "Annapurna Base Camp North Trek",
    "abc-and--tilicho": "Annapurna Circuit with Tilicho Lake Trek",
    "act-16": "Annapurna Circuit Trek",
    "act-and-narphu": "Nar Phu Valley Trek with Annapurna Circuit",
    "ama-dablam": "Ama Dablam Expedition",
    "classical-ebc-21": "Classical Everest Base Camp Trek",
    "dhaulagiri-circuit": "Dhaulagiri Circuit Trek",
    "ebc-13-days": "Everest Base Camp Trek",
    "ebc-3-pass": "Everest Three Passes Trek",
    "ebc-8-days-with-heli-return": "Everest View Heli Trek",
    "ebc-high-pass-and-island-pek": "Everest High Passes and Island Peak",
    "ebc-and--ebc-heli-return": "Everest Base Camp Trek with Helicopter Return",
    "ebc-and--gokyo": "Gokyo to Everest Base Camp Trek",
    "ebc-and--island-peak": "Everest Base Camp with Island Peak",
    "ebc-and--lobuche-east": "Everest Base Camp and Lobuche East",
    "ebc-and-gokyo-and-renjo-la": "Gokyo and Renjo La Pass Trek",
    "gokyo-lake": "Gokyo Lake Trek",
    "island-peak-climbing": "Island Peak Climbing",
    "kanchanjunga-circuit-trek": "Kanchenjunga Base Camp Trek",
    "khopra-dada-trek": "Khopra Danda Trek",
    "kuxury-gokyo--and--renjo-la": "Luxury Gokyo & Renjo La Pass Trek",
    "langtang-helambu": "Langtang Helambu Trek",
    "luxury-act-and--tilicho": "Luxury Annapurna Circuit with Tilicho Lake Trek",
    "luxury-act": "Luxury Annapurna Circuit Trek",
    "luxury-ebc-13": "Luxury Everest Base Camp Trek",
    "luxury-ebc-trek": "Luxury Everest Base Camp Trek",
    "luxury-ghorepani-abc-and--ghandruk-trek": "Luxury Ghorepani & Annapurna Sanctuary Trek",
    "luxury-hugh-pass--and--island-peak": "Luxury Everest High Passes & Island Peak",
    "luxury-upper-dolpo-treks": "Luxury Upper Dolpo Trek",
    "mera-peak-climbing": "Mera Peak Climbing",
    "pisang-peak-and--thorong-la-pass": "Pisang Peak and Thorung La Pass",
    "poon-hill-5-das": "Ghorepani Poon Hill Trek",
    "shivapuri-chisapani-trek": "Shivapuri-Chisapani Trek",
    "short-abvc": "Short Annapurna Base Camp Trek",
    "tashi-lapcha-pass-trek": "Tashi Lapcha Pass Trek",
    "tent-peak-climbing-with-abc": "Tent Peak Climbing with Annapurna Base Camp",
    "upper-dolpa-treks": "Upper Dolpo Trek",
    "yala-peak-cllimbing": "Yala Peak Climbing",
}

def scrub_text(s: str) -> str:
    if not s:
        return ""
    # Remove HYPERLINK "..." \t "..." \l "..."
    s = re.sub(r'HYPERLINK\s+"[^"]*"(?:\s+\\[tl]\s+"[^"]*")*', "", s)
    # Remove any leaked URLs from scraped chats/sites
    s = re.sub(r'https?://(?:chat\.deepseek\.com|www\.tourradar\.com|tourradar\.com|footprintadventure\.com|wanderlog\.com)[^\s"\']*', "", s)
    # Remove stray Word escape tokens
    s = re.sub(r'\s+\\[tl]\s+"[^"]*"', "", s)
    s = s.replace("\r", "")
    # Collapse multiple blank lines and trailing spaces
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in s.split("\n")]
    lines = [ln for ln in lines if ln and not re.match(r'^["\s\\]+$', ln)]
    return "\n".join(lines).strip()

BAD_INC_RE = re.compile(
    r"^(Item|Status|Cost|Approx\.?\s*Cost|Upgrade|Cost\s*\(USD\)|Not\s*included|What\s*Is\s*(?:Not\s*)?Included|Package\s*Type|Group\s*Joining|Private\s*Trek|Premium\s*Private|Included|Excluded)$"
    r"|^\$[\d,]+|^\+\$[\d,]+|^~\$[\d,]+|^NPR\s*[\d,]+|^\d+-\d+\s*per\s*day|\bper\s*day\b|\bpax\b|\bper\s*person\b",
    re.I,
)

def clean_list(items):
    out = []
    seen = set()
    for it in items or []:
        c = scrub_text(str(it))
        if not c or len(c) < 3:
            continue
        if BAD_INC_RE.search(c):
            continue
        low = c.lower()
        if low in seen:
            continue
        seen.add(low)
        out.append(c)
    return out

def is_valid_day_title(title: str) -> bool:
    t = re.sub(r"^Day\s*0*\d+[:.\s-]*", "", title, flags=re.I).strip()
    # Must contain at least 4 alphabetic chars and not be a temperature/cost fragment like "-15", "C, Night 0-5", "Day 5-15"
    if len(re.findall(r"[A-Za-z]", t)) < 4:
        return False
    if re.match(r"^(C,|Night\s*\d|Day\s*\d+-\d+|-\d+)", t, re.I):
        return False
    return True

def dedupe_days(days):
    if not days:
        return []
    cleaned = []
    for d in days:
        title = scrub_text(d.get("title", "")).replace("\n", " ")
        title = re.sub(r"\s+", " ", title).strip()
        desc = scrub_text(d.get("description", ""))
        alt = scrub_text(d.get("altitude", ""))
        dur = scrub_text(d.get("duration", ""))
        if not title or not is_valid_day_title(title):
            continue
        cleaned.append({
            "title": title,
            "description": desc,
            "altitude": alt,
            "duration": dur,
        })

    if not cleaned:
        return []

    # Find all indices where Day 1 / Day 01 starts
    day1_indices = [
        i for i, d in enumerate(cleaned)
        if re.match(r"^Day\s*0*1\b", d["title"], re.I)
    ]

    if len(day1_indices) >= 2:
        # Pick the segment starting at a Day 01 that has the longest total description (Detailed Itinerary)
        best_seg = cleaned[day1_indices[-1]:]
        best_score = -1
        for k, start_idx in enumerate(day1_indices):
            end_idx = day1_indices[k + 1] if k + 1 < len(day1_indices) else len(cleaned)
            seg = cleaned[start_idx:end_idx]
            desc_len = sum(len(x["description"]) for x in seg)
            # Prefer segments with more detailed descriptions and reasonable day count
            score = desc_len + len(seg) * 10
            if score > best_score:
                best_score = score
                best_seg = seg
        cleaned = best_seg

    # Ensure sequential Day 01..N and no duplicate consecutive day numbers
    final_days = []
    seen_nums = set()
    for d in cleaned:
        m_num = re.match(r"^Day\s*0*(\d+)\b[:.\s-]*(.*)$", d["title"], re.I)
        if m_num:
            num = int(m_num.group(1))
            rest = m_num.group(2).strip()
            if num in seen_nums:
                continue
            seen_nums.add(num)
            d["title"] = f"Day {num:02d}: {rest}" if rest else d["title"]
        final_days.append(d)

    return final_days

for slug, entry in cat.items():
    if slug in CLEAN_TITLES:
        entry["rawTitle"] = CLEAN_TITLES[slug]
    entry["seoTitle"] = scrub_text(entry.get("seoTitle", ""))
    entry["metaDesc"] = scrub_text(entry.get("metaDesc", ""))
    entry["overview"] = scrub_text(entry.get("overview", ""))
    entry["whyChoose"] = scrub_text(entry.get("whyChoose", ""))
    entry["highlights"] = [
        h for h in clean_list(entry.get("highlights", []))
        if len(h) > 6
    ]
    entry["inclusions"] = clean_list(entry.get("inclusions", []))
    entry["exclusions"] = clean_list(entry.get("exclusions", []))
    entry["itineraryDays"] = dedupe_days(entry.get("itineraryDays", []))
    entry["hiddenCosts"] = scrub_text(entry.get("hiddenCosts", ""))
    entry["optionalUpgrades"] = scrub_text(entry.get("optionalUpgrades", ""))
    if entry.get("faqs"):
        for fq in entry["faqs"]:
            fq["q"] = scrub_text(fq.get("q", ""))
            fq["a"] = scrub_text(fq.get("a", ""))
    # Scrub fullDocumentText of HYPERLINK tokens too so extractSectionText never leaks them
    entry["fullDocumentText"] = scrub_text(entry.get("fullDocumentText", ""))

new_json = json.dumps(cat, indent=2, ensure_ascii=False)
with open(p, "w", encoding="utf-8") as f:
    f.write(prefix + new_json + suffix)

print("Cleaned ITINERARY_CATALOG! Summary:")
for slug, entry in cat.items():
    days = entry["itineraryDays"]
    d1 = sum(1 for d in days if re.match(r"^Day\s*0*1\b", d["title"], re.I))
    print(f"  {slug:38s} | {entry['rawTitle']:42s} | days={len(days):2d} | day1={d1}")
