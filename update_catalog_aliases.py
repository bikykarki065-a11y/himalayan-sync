import json
import re

output_ts = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\itineraryCatalog.ts"

with open(output_ts, "r", encoding="utf-8") as f:
    content = f.read()

# Add aliases mapping and enhanced fallback helper
alias_helper = """
const ALIAS_MAP: Record<string, string> = {
  "everest-base-camp": "ebc-13-days",
  "everest-base-camp-trek-13-days": "ebc-13-days",
  "annapurna-circuit": "act-16",
  "gokyo-lakes": "gokyo-lake",
  "kanchenjunga": "kanchanjunga-circuit-trek",
  "short-abc": "short-abvc",
  "island-peak": "island-peak-climbing",
  "mera-peak": "mera-peak-climbing",
  "lobuche-east": "ebc-and--lobuche-east",
  "upper-mustang": "luxury-act",
  "langtang-valley": "langtang-helambu",
};

export const getItineraryPackageData = (slug: string): ItineraryPackageData | null => {
  if (!slug) return null;
  const norm = slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  if (ALIAS_MAP[norm]) return ITINERARY_CATALOG[ALIAS_MAP[norm]] || null;
  if (ITINERARY_CATALOG[norm]) return ITINERARY_CATALOG[norm];
  
  // Fuzzy match
  const keys = Object.keys(ITINERARY_CATALOG);
  const matched = keys.find(k => k.includes(norm) || norm.includes(k));
  if (matched) return ITINERARY_CATALOG[matched];

  return ITINERARY_CATALOG["ebc-13-days"] || null;
};
"""

content = content.replace("export const getItineraryPackageData = (slug: string): ItineraryPackageData | null => {\n  if (!slug) return null;\n  const norm = slug.toLowerCase().replace(/[^a-z0-9]+/g, \"-\").replace(/(^-|-$)/g, \"\");\n  return ITINERARY_CATALOG[norm] || ITINERARY_CATALOG[slug] || null;\n};", alias_helper)

with open(output_ts, "w", encoding="utf-8") as out_f:
    out_f.write(content)

print("Updated itineraryCatalog.ts with aliases & fuzzy lookup.")
