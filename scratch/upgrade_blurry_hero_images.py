import os, shutil

assets_dir = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\assets"
photo_dirs = [
    r"C:\Users\kiran karki\Desktop\himalayan-sync\public\himalayan-sync photo",
    r"C:\Users\kiran karki\Desktop\himalayan-sync\public\himalayan-sync-photo",
]

KEYWORD_TO_ASSET = [
    ("everest base camp", "trek-ebc-hero.jpg"),
    ("everest three passes", "trek-everest.jpg"),
    ("everest high passes", "trek-everest.jpg"),
    ("everest panorama", "trek-everest.jpg"),
    ("everest view heli", "trek-heli-gosaikunda.jpg"),
    ("everest flight", "trek-ebc-hero.jpg"),
    ("gokyo", "trek-gokyo.jpg"),
    ("ama dablam", "trek-everest.jpg"),
    ("island peak", "trek-island-peak.jpg"),
    ("mera peak", "trek-mera-peak.jpg"),
    ("yala peak", "trek-yala-peak.jpg"),
    ("lobuche", "trek-lobuche.jpg"),
    ("langtang", "trek-langtang.jpg"),
    ("tsum valley", "trek-manaslu.jpg"),
    ("manaslu", "trek-manaslu.jpg"),
    ("annapurna base camp", "trek-abc.jpg"),
    ("annapurna circuit", "trek-annapurna.jpg"),
    ("khopra", "trek-annapurna.jpg"),
    ("mardi himal", "trek-mardi.jpg"),
    ("nar phu", "trek-narphu.jpg"),
    ("upper mustang", "trek-mustang.jpg"),
    ("upper dolpo", "trek-dolpo.jpg"),
    ("kanchenjunga", "trek-kanchenjunga.jpg"),
    ("makalu", "trek-makalu.jpg"),
    ("dhaulagiri", "trek-rolwaling.jpg"),
    ("bhaktapur", "trek-bhaktapur.jpg"),
    ("kathmandu", "trek-bhaktapur.jpg"),
    ("unesco", "trek-bhaktapur.jpg"),
    ("nagarkot", "about-hero.jpg"),
    ("lumbini", "trek-lumbini.jpg"),
    ("bhutan", "trek-monastery.jpg"),
    ("druk path", "trek-monastery.jpg"),
    ("laya gasa", "trek-monastery.jpg"),
    ("sikkim", "trek-kanchenjunga.jpg"),
    ("roopkund", "trek-annapurna.jpg"),
    ("stok kangri", "trek-mustang.jpg"),
    ("rafting", "hero-mountains.jpg"),
    ("paragliding", "trek-mardi.jpg"),
    ("ultra light", "trek-annapurna.jpg"),
    ("nepal", "hero-mountains.jpg"),
]

replaced = 0
for pdir in photo_dirs:
    if not os.path.exists(pdir):
        continue
    for fn in sorted(os.listdir(pdir)):
        if not fn.lower().endswith(" 1.jpg"):
            continue
        fp = os.path.join(pdir, fn)
        sz = os.path.getsize(fp)
        if sz >= 35000:
            continue

        # 1. Try matching HD asset in src/assets
        low = fn.lower()
        chosen = None
        for kw, asset_name in KEYWORD_TO_ASSET:
            if kw in low:
                cand = os.path.join(assets_dir, asset_name)
                if os.path.exists(cand):
                    chosen = cand
                    break

        # 2. If not matched, check slots 2..5 of the same trek for a >=50KB image
        if not chosen:
            prefix = fn[:-6] # strip " 1.jpg"
            best_sz = sz
            for slot in [" 2.jpg", " 3.jpg", " 4.jpg", " 5.jpg"]:
                cand = os.path.join(pdir, prefix + slot)
                if os.path.exists(cand) and os.path.getsize(cand) > best_sz:
                    best_sz = os.path.getsize(cand)
                    chosen = cand

        # 3. Fallback to hero-mountains.jpg
        if not chosen:
            chosen = os.path.join(assets_dir, "hero-mountains.jpg")

        if chosen and os.path.exists(chosen) and os.path.getsize(chosen) > sz:
            shutil.copy2(chosen, fp)
            replaced += 1
            print(f"Upgraded {os.path.basename(pdir)}/{fn} ({sz}B -> {os.path.getsize(fp)}B from {os.path.basename(chosen)})")

print(f"Total lead images upgraded: {replaced}")
