import os, json, re

# 1. Check itineraryCatalog.ts slugs
cat_path = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\itineraryCatalog.ts"
with open(cat_path, "r", encoding="utf-8") as f:
    cat_text = f.read()

slugs = re.findall(r'^\s*"([a-z0-9-]+)":\s*\{', cat_text, re.M)
print(f"itineraryCatalog.ts has {len(slugs)} slugs:")
print(", ".join(slugs[:30]), "...")

# Check which expected slugs from txt/pdf are present
expected = [
    "everest-panorama-trek-9-days",
    "everest-base-camp-trek-14-days",
    "everest-base-camp-trek",
    "everest-base-camp-trek-with-helicopter-return-12-days",
    "everest-base-camp-trek-without-lukla-flight-17-days",
    "everest-base-camp-with-island-peak-19-days",
    "everest-high-passes-and-island-peak-23-days",
    "everest-three-passes-trek-20-days",
    "everest-view-heli-trek-8-days",
    "gokyo-and-renjo-la-pass-trek-14-days",
    "gokyo-lake-trek-13-days",
    "gokyo-to-ebc-trek-with-heli-return-15-days",
    "gokyo-to-everest-base-camp-trek-17-days",
    "langtang-helambu-trek-17-days",
    "langtang-valley-ganja-la-pass-trek-14-days",
    "langtang-valley-trek-10-days",
    "bhutan-vistas-tour-5-days",
    "druk-path-trek-8-days",
    "lhasa-tour-from-kathmandu-10-days",
    "markha-valley-trek-9-days",
]
for s in expected:
    print(f"  {s}: {'FOUND' if s in slugs else 'MISSING'}")

# 2. Check image file sizes for Everest Base Camp and others
photo_dir = r"C:\Users\kiran karki\Desktop\himalayan-sync\public\himalayan-sync photo"
if os.path.exists(photo_dir):
    ebc_files = [fn for fn in sorted(os.listdir(photo_dir)) if "everest" in fn.lower()]
    print("\nEverest photos in public/himalayan-sync photo:")
    for fn in ebc_files[:25]:
        print(f"  {fn}: {os.path.getsize(os.path.join(photo_dir, fn))} bytes")
