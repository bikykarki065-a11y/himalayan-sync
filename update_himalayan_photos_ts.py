import os
import json
import re

photo_dir = r"public\himalayan-sync-photo"
files = [f for f in os.listdir(photo_dir) if f.endswith(('.jpg', '.jpeg', '.png', '.webp'))]

photo_map = {}
all_files = []

for f in files:
    web_path = f"/himalayan-sync-photo/{f}"
    all_files.append(web_path)
    
    # Strip numbers and extension to get group key
    prefix = re.sub(r'-\d+\.(jpg|jpeg|png|webp)$', '', f, flags=re.IGNORECASE)
    prefix_slug = re.sub(r'[^a-z0-9]+', '-', prefix.lower()).strip('-')
    
    if prefix_slug not in photo_map:
        photo_map[prefix_slug] = []
    if web_path not in photo_map[prefix_slug]:
        photo_map[prefix_slug].append(web_path)

ts_content = f"""// Auto-generated URL-safe Himalayan Sync Photo registry
export const HIMALAYAN_SYNC_PHOTOS: Record<string, string[]> = {json.dumps(photo_map, indent=2)};

export const ALL_HIMALAYAN_PHOTOS: string[] = {json.dumps(all_files, indent=2)};

export const getHimalayanSyncPhotos = (slug: string, title?: string): string[] => {{
  const normSlug = (slug || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const normTitle = (title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  // 1. Direct slug match
  if (HIMALAYAN_SYNC_PHOTOS[normSlug] && HIMALAYAN_SYNC_PHOTOS[normSlug].length >= 5) {{
    return HIMALAYAN_SYNC_PHOTOS[normSlug].slice(0, 5);
  }}

  // 2. Direct title match
  if (HIMALAYAN_SYNC_PHOTOS[normTitle] && HIMALAYAN_SYNC_PHOTOS[normTitle].length >= 5) {{
    return HIMALAYAN_SYNC_PHOTOS[normTitle].slice(0, 5);
  }}

  // 3. Partial matching
  const keys = Object.keys(HIMALAYAN_SYNC_PHOTOS);
  const matchedKey = keys.find(k => k.includes(normSlug) || normSlug.includes(k) || (normTitle && (k.includes(normTitle) || normTitle.includes(k))));
  
  if (matchedKey && HIMALAYAN_SYNC_PHOTOS[matchedKey].length >= 1) {{
    const list = [...HIMALAYAN_SYNC_PHOTOS[matchedKey]];
    let idx = 0;
    while (list.length < 5) {{
      list.push(ALL_HIMALAYAN_PHOTOS[(idx * 7) % ALL_HIMALAYAN_PHOTOS.length]);
      idx++;
    }}
    return list.slice(0, 5);
  }}

  // 4. Clean fallback using sanitized /himalayan-sync-photo/ paths
  return [
    "/himalayan-sync-photo/default-hero.jpg",
    ALL_HIMALAYAN_PHOTOS[0] || "/himalayan-sync-photo/default-hero.jpg",
    ALL_HIMALAYAN_PHOTOS[1] || "/himalayan-sync-photo/default-hero.jpg",
    ALL_HIMALAYAN_PHOTOS[2] || "/himalayan-sync-photo/default-hero.jpg",
    ALL_HIMALAYAN_PHOTOS[3] || "/himalayan-sync-photo/default-hero.jpg",
  ];
}};
"""

with open(r"src\data\himalayanPhotos.ts", "w", encoding="utf-8") as out:
    out.write(ts_content)

print(f"Successfully generated himalayanPhotos.ts with {len(all_files)} sanitized web paths.")
