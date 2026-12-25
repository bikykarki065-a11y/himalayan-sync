import os, re, json
from pypdf import PdfReader

ITERNARY_DIR = r"C:\Users\kiran karki\Desktop\iternary"
OUT_TS = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\desktopItineraries.ts"

def slugify(s: str) -> str:
    s = s.lower()
    s = re.sub(r"[–—]", "-", s)
    s = s.replace("&", "and")
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")

def parse_short_and_detailed(short_lines, detail_lines):
    day_summaries = []
    for line in short_lines:
        m = re.match(r"^Day\s*0*(\d+)\s*:\s*(.+)$", line.strip(), re.I)
        if m:
            day_num = int(m.group(1))
            title = m.group(2).strip()
            alt_m = re.search(r"\((\d[\d,]*\s*m)\)", title)
            day_summaries.append({
                "day": day_num,
                "title": title,
                "altitude": alt_m.group(1) if alt_m else None,
            })

    # Parse detailed days
    days = []
    cur = None
    meta_lines = []
    body_lines = []

    def flush():
        nonlocal cur, meta_lines, body_lines
        if not cur:
            return
        alt = cur.get("altitude") or ""
        dur = cur.get("duration") or ""
        dist = ""
        for ml in meta_lines:
            # Handle bullet format "* Trekking Hours: ..." or inline "Activity: ... • Max Altitude: ..."
            parts = [p.strip() for p in re.split(r"\s*•\s*", ml.lstrip("* ").strip()) if p.strip()]
            for p in parts:
                if re.match(r"^(Max Altitude|Sleep Altitude|Altitude)\s*:", p, re.I) and not alt:
                    alt = p.split(":", 1)[1].strip()
                elif re.match(r"^(Trekking Hours|Duration|Drive|Flight Duration|Drive / Walk|Walk|Walking|Flight)\s*:", p, re.I) and not dur:
                    dur = p.split(":", 1)[1].strip()
                elif re.match(r"^Distance\s*:", p, re.I):
                    dist = p.split(":", 1)[1].strip()
        if dist and dur:
            dur = f"{dur} ({dist})"
        elif dist and not dur:
            dur = dist

        if not alt:
            alt_m = re.search(r"\((\d[\d,]*\s*m)\)", cur["title"])
            if alt_m:
                alt = alt_m.group(1)

        desc = " ".join(l.strip() for l in body_lines if l.strip()).strip()
        if not desc and meta_lines:
            desc = " | ".join(l.lstrip("* ").strip() for l in meta_lines)
        days.append({
            "title": cur["title"],
            "description": desc,
            "altitude": alt,
            "duration": dur,
        })
        cur = None
        meta_lines = []
        body_lines = []

    for raw in detail_lines:
        line = raw.strip()
        if not line:
            continue
        m = re.match(r"^Day\s*0*(\d+)\s*:\s*(.+)$", line, re.I)
        if m:
            flush()
            cur = {"day": int(m.group(1)), "title": f"Day {int(m.group(1)):02d}: {m.group(2).strip()}"}
            continue
        if cur:
            if line.startswith("*") or re.match(r"^(Activity|Max Altitude|Sleep Altitude|Altitude Change|Trekking Hours|Flight Duration|Distance|Duration|Drive|Drive / Walk|Walk)\s*:", line, re.I):
                meta_lines.append(line)
            else:
                body_lines.append(line)
    flush()
    return day_summaries, days

entries = {}

# 1. Parse all .txt files in Desktop/iternary
for fn in sorted(os.listdir(ITERNARY_DIR)):
    if not fn.lower().endswith(".txt"):
        continue
    fp = os.path.join(ITERNARY_DIR, fn)
    raw_title = re.sub(r"^[•\s]+", "", os.path.splitext(fn)[0]).strip()
    with open(fp, "r", encoding="utf-8", errors="replace") as f:
        lines = f.read().splitlines()

    short_lines, detail_lines = [], []
    mode = None
    for line in lines:
        low = line.strip().lower()
        if "short itinerary" in low:
            mode = "short"
            continue
        elif "detailed itinerary" in low or "day-by-day" in low:
            mode = "detail"
            continue
        if mode == "short":
            short_lines.append(line)
        elif mode == "detail":
            detail_lines.append(line)

    day_summaries, days = parse_short_and_detailed(short_lines, detail_lines)
    slug = slugify(raw_title)
    entries[slug] = {
        "slug": slug,
        "title": raw_title,
        "daySummaries": day_summaries,
        "itineraryDays": days,
    }
    print(f"TXT: {slug} -> {len(day_summaries)} summary days, {len(days)} detailed days")

# 2. Parse Bhutan, India, Tibet PDFs
for pdf_name in [
    "Bhutan Trekking and Tour Itineraries.pdf",
    "India Trekking and Tour Itineraries.pdf",
    "Tibet Trekking and Tour Itineraries.pdf",
]:
    fp = os.path.join(ITERNARY_DIR, pdf_name)
    if not os.path.exists(fp):
        continue
    reader = PdfReader(fp)
    all_lines = []
    for pg in reader.pages:
        txt = pg.extract_text() or ""
        for l in txt.splitlines():
            ls = l.strip()
            # skip page footers
            if re.match(r"^(KINGDOM OF BHUTAN|INDIA|TIBET)\s+—", ls) or re.match(r"^Page \d+ of \d+", ls):
                continue
            if ls:
                all_lines.append(ls)

    # Find each itinerary block anchored by "SHORT ITINERARY"
    short_indices = [i for i, l in enumerate(all_lines) if l.upper() == "SHORT ITINERARY"]
    for idx_pos, s_idx in enumerate(short_indices):
        title_line = all_lines[s_idx - 1] if s_idx > 0 else "Untitled"
        # Clean common category headers if title_line accidentally caught one
        next_s = short_indices[idx_pos + 1] if idx_pos + 1 < len(short_indices) else len(all_lines)
        # End of this itinerary is before the next itinerary's title (which is 1 line before next SHORT ITINERARY, or 2 if category header)
        end_idx = next_s - 1 if idx_pos + 1 < len(short_indices) else len(all_lines)

        block = all_lines[s_idx + 1 : end_idx]
        # Remove trailing category header line if present at the very end before next title
        if idx_pos + 1 < len(short_indices) and block:
            cat_headers = {
                "Cultural Tour and Sightseeing", "Trekking in Bhutan", "Festival Tours",
                "Cycling and Mountain Biking", "Motorcycling", "Multi Country Tours",
                "Trekking in India", "Climbing and Expedition", "Luxury Tours", "Day Trips",
                "Multi Country Tours (Specialty)", "Trekking in Tibet",
            }
            if block[-1] in cat_headers:
                block = block[:-1]

        d_idx = next((j for j, l in enumerate(block) if l.upper() == "DAY-BY-DAY ITINERARY"), len(block))
        short_lines = block[:d_idx]
        detail_lines = block[d_idx + 1 :] if d_idx < len(block) else []

        day_summaries, days = parse_short_and_detailed(short_lines, detail_lines)
        slug = slugify(title_line)
        entries[slug] = {
            "slug": slug,
            "title": title_line,
            "daySummaries": day_summaries,
            "itineraryDays": days,
        }
        print(f"PDF ({pdf_name.split()[0]}): {slug} -> {len(day_summaries)} summary, {len(days)} detailed")

# Add helpful slug aliases so all routes match cleanly
ALIASES = {
    "everest-base-camp-trek": "everest-base-camp-trek-14-days",
    "everest-panorama-trek": "everest-panorama-trek-9-days",
    "everest-view-heli-trek": "everest-view-heli-trek-8-days",
    "gokyo-lakes-trek": "gokyo-lake-trek-13-days",
    "gokyo-to-everest-base-camp-trek-with-heli-return-15-days": "gokyo-to-ebc-trek-with-heli-return-15-days",
    "langtang-valley-trek": "langtang-valley-trek-10-days",
    "everest-three-passes-trek": "everest-three-passes-trek-20-days",
    "everest-three-passes": "everest-three-passes-trek-20-days",
    "nepal-and-tibet-15-days": "nepal-and-tibet-tour-15-days",
    "nepal-tibet-and-bhutan-20-days": "nepal-tibet-and-bhutan-tour-20-days",
    "nepal-and-bhutan-15-days": "nepal-and-bhutan-tour-15-days",
}

ts_content = (
    "// Auto-generated from C:\\Users\\kiran karki\\Desktop\\iternary (.txt & regional PDFs)\n"
    "import type { ItineraryDay } from './itineraryCatalog';\n\n"
    "export interface DesktopItineraryEntry {\n"
    "  slug: string;\n"
    "  title: string;\n"
    "  daySummaries: { day: number; title: string; altitude?: string | null }[];\n"
    "  itineraryDays: ItineraryDay[];\n"
    "}\n\n"
    f"export const DESKTOP_ITINERARIES: Record<string, DesktopItineraryEntry> = {json.dumps(entries, indent=2, ensure_ascii=False)};\n\n"
    f"export const DESKTOP_ITINERARY_ALIASES: Record<string, string> = {json.dumps(ALIASES, indent=2)};\n\n"
    "export function getDesktopItinerary(slug: string): DesktopItineraryEntry | null {\n"
    "  const s = (slug || '').toLowerCase().trim();\n"
    "  if (!s) return null;\n"
    "  const resolved = DESKTOP_ITINERARY_ALIASES[s] || s;\n"
    "  if (DESKTOP_ITINERARIES[resolved]) return DESKTOP_ITINERARIES[resolved];\n"
    "  // Fuzzy fallback: match ignoring -N-days suffix\n"
    "  const base = resolved.replace(/-\\d+-days?$/, '');\n"
    "  const found = Object.values(DESKTOP_ITINERARIES).find((e) => e.slug.replace(/-\\d+-days?$/, '') === base);\n"
    "  return found || null;\n"
    "}\n"
)

with open(OUT_TS, "w", encoding="utf-8") as f:
    f.write(ts_content)

print(f"\nWrote {len(entries)} itineraries to {OUT_TS}")
