import json
import re
import os

input_json = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\extractedItineraries.json"
output_ts = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\itineraryCatalog.ts"

with open(input_json, "r", encoding="utf-8") as f:
    raw_data = json.load(f)

def clean_lines(lines):
    # Strip metadata lines at start
    cleaned = []
    skip = True
    for line in lines:
        l = line.strip()
        if "EVEREST" in l.upper() or "TREK" in l.upper() or "ANNAPURNA" in l.upper() or "LANGTANG" in l.upper() or "MANASLU" in l.upper() or "SEO PACKAGE" in l.upper():
            skip = False
        if not skip:
            cleaned.append(l)
    return cleaned if cleaned else lines

parsed_catalog = {}

for slug, item in raw_data.items():
    raw_lines = item.get("rawLines", [])
    full_text = item.get("fullText", "")
    raw_title = item.get("rawTitle", "")
    
    # Extract Title & Meta
    title_match = re.search(r'SEO Title\s*\n\s*([^\n]+)', full_text, re.I)
    meta_desc_match = re.search(r'Meta Description\s*\n\s*([^\n]+)', full_text, re.I)
    
    seo_title = title_match.group(1).strip() if title_match else f"{raw_title} - Himalayan Sync"
    meta_desc = meta_desc_match.group(1).strip() if meta_desc_match else f"Guided {raw_title} trek with expert local guides."
    
    # Extract Overview
    overview_match = re.search(r'URL Slug[^\n]*\n\s*([\s\S]*?)(?=Why Choose|Key Highlights|Difficulty Level|2\. DETAILED ITINERARY|3\. PACKING LIST|4\. COST|5\. FAQ)', full_text, re.I)
    overview_text = overview_match.group(1).strip() if overview_match else full_text[:800]
    
    # Extract Why Choose
    why_match = re.search(r'Why Choose[^\n]*\n\s*([\s\S]*?)(?=Key Highlights|Who This Trek Is For|2\. DETAILED ITINERARY|3\. PACKING LIST)', full_text, re.I)
    why_text = why_match.group(1).strip() if why_match else ""
    
    # Extract Highlights
    highlights_match = re.search(r'Key Highlights\s*\n\s*([\s\S]*?)(?=Who This Trek Is For|Difficulty Level|2\. DETAILED ITINERARY|3\. PACKING LIST)', full_text, re.I)
    highlights_raw = highlights_match.group(1).strip() if highlights_match else ""
    highlights = [h.strip("- •\t") for h in highlights_raw.splitlines() if h.strip("- •\t")]
    
    # Extract Itinerary Days
    day_matches = re.findall(r'(Day\s*\d+[:\-\s]*[^\n]+)\n([\s\S]*?)(?=(?:Day\s*\d+|3\. PACKING LIST|4\. COST|5\. FAQ|6\. SEO|$))', full_text, re.I)
    itinerary_days = []
    for d_title, d_desc in day_matches:
        d_title_clean = d_title.strip()
        # Extract altitude / duration if present
        alt_m = re.search(r'(\d+[\d,]*\s*m)', d_desc, re.I)
        dur_m = re.search(r'(\d+[-–]\d+\s*hrs|\d+\s*hours)', d_desc, re.I)
        itinerary_days.append({
            "title": d_title_clean,
            "description": d_desc.strip(),
            "altitude": alt_m.group(1) if alt_m else "",
            "duration": dur_m.group(1) if dur_m else ""
        })
        
    # Extract Packing List
    packing_match = re.search(r'3\. PACKING LIST\s*\n\s*([\s\S]*?)(?=4\. COST|5\. FAQ|6\. SEO|$)', full_text, re.I)
    packing_text = packing_match.group(1).strip() if packing_match else ""
    
    # Extract Inclusions
    inc_match = re.search(r'What Is Included\s*\n\s*([\s\S]*?)(?=What Is Not Included|Hidden Costs|5\. FAQ|$)', full_text, re.I)
    inc_raw = inc_match.group(1).strip() if inc_match else ""
    inclusions = [i.strip("- •\t") for i in inc_raw.splitlines() if i.strip("- •\t") and "Status" not in i and "Included" not in i]
    
    # Extract Exclusions
    exc_match = re.search(r'What Is Not Included\s*\n\s*([\s\S]*?)(?=Hidden Costs|Optional Upgrades|5\. FAQ|$)', full_text, re.I)
    exc_raw = exc_match.group(1).strip() if exc_match else ""
    exclusions = [e.strip("- •\t") for e in exc_raw.splitlines() if e.strip("- •\t") and "Not included" not in e]
    
    # Extract Hidden Costs
    hidden_match = re.search(r'Hidden Costs[^\n]*\n\s*([\s\S]*?)(?=Optional Upgrades|Pricing Notes|5\. FAQ|$)', full_text, re.I)
    hidden_text = hidden_match.group(1).strip() if hidden_match else ""
    
    # Extract Optional Upgrades
    upgrades_match = re.search(r'Optional Upgrades\s*\n\s*([\s\S]*?)(?=Pricing Notes|5\. FAQ|6\. SEO|$)', full_text, re.I)
    upgrades_text = upgrades_match.group(1).strip() if upgrades_match else ""
    
    # Extract FAQs
    faq_match = re.search(r'5\. FAQ SECTION\s*\n\s*([\s\S]*?)(?=6\. SEO BLOG|Keyword Clusters|Internal Linking|$)', full_text, re.I)
    faq_raw = faq_match.group(1).strip() if faq_match else ""
    faq_pairs = re.findall(r'(\d+\.\s*[^\n\?]+\??)\s*\n([^\n]+)', faq_raw)
    faqs = [{"q": q.strip(), "a": a.strip()} for q, a in faq_pairs]
    
    # Extract Blog Ideas & SEO
    blog_match = re.search(r'Related Blog Topics\s*\n\s*([\s\S]*?)(?=Keyword Clusters|Internal Linking|$)', full_text, re.I)
    blogs_raw = blog_match.group(1).strip() if blog_match else ""
    blogs = [b.strip("- •\t") for b in blogs_raw.splitlines() if b.strip("- •\t")]
    
    keywords_match = re.search(r'Keyword Clusters\s*\n\s*([\s\S]*?)(?=Internal Linking Suggestions|$)', full_text, re.I)
    keywords_text = keywords_match.group(1).strip() if keywords_match else ""
    
    links_match = re.search(r'Internal Linking Suggestions\s*\n\s*([\s\S]*?)(?=$)', full_text, re.I)
    links_text = links_match.group(1).strip() if links_match else ""

    parsed_catalog[slug] = {
        "slug": slug,
        "rawTitle": raw_title,
        "seoTitle": seo_title,
        "metaDesc": meta_desc,
        "overview": overview_text,
        "whyChoose": why_text,
        "highlights": highlights,
        "itineraryDays": itinerary_days,
        "packingList": packing_text,
        "inclusions": inclusions,
        "exclusions": exclusions,
        "hiddenCosts": hidden_text,
        "optionalUpgrades": upgrades_text,
        "faqs": faqs,
        "blogs": blogs,
        "keywords": keywords_text,
        "internalLinks": links_text,
        "fullDocumentText": full_text
    }

print(f"Parsed {len(parsed_catalog)} complete itineraries.")

ts_code = f"""// Auto-generated itinerary catalog derived from Desktop/iternary documents
export interface ItineraryDay {{
  title: string;
  description: string;
  altitude?: string;
  duration?: string;
}}

export interface FAQItem {{
  q: string;
  a: string;
}}

export interface ItineraryPackageData {{
  slug: string;
  rawTitle: string;
  seoTitle: string;
  metaDesc: string;
  overview: string;
  whyChoose: string;
  highlights: string[];
  itineraryDays: ItineraryDay[];
  packingList: string;
  inclusions: string[];
  exclusions: string[];
  hiddenCosts: string;
  optionalUpgrades: string;
  faqs: FAQItem[];
  blogs: string[];
  keywords: string;
  internalLinks: string;
  fullDocumentText: string;
}}

export const ITINERARY_CATALOG: Record<string, ItineraryPackageData> = {json.dumps(parsed_catalog, indent=2)};

export const getItineraryPackageData = (slug: string): ItineraryPackageData | null => {{
  if (!slug) return null;
  const norm = slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return ITINERARY_CATALOG[norm] || ITINERARY_CATALOG[slug] || null;
}};
"""

with open(output_ts, "w", encoding="utf-8") as out_f:
    out_f.write(ts_code)

print("Saved itineraryCatalog.ts successfully.")
