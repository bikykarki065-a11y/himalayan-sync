import os
import shutil
import re

dst_dir = r"public\himalayan-sync-photo"
os.makedirs(dst_dir, exist_ok=True)

# Sources
sources = [
    r"C:\Users\kiran karki\Desktop\himalayan-sync photo",
    r"C:\Users\kiran karki\Desktop\baba's photo"
]

all_photos = []
for s in sources:
    if os.path.exists(s):
        for f in os.listdir(s):
            if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
                full_p = os.path.join(s, f)
                all_photos.append(full_p)
                # Copy exact file into public/himalayan-sync-photo
                dst_exact = os.path.join(dst_dir, f)
                if not os.path.exists(dst_exact):
                    shutil.copy(full_p, dst_exact)

print(f"Total photos collected from desktop sources: {len(all_photos)}")

# Ensure Ghorepani Poon Hill Trek 1-5 exist
ghorepani_titles = [
    "Ghorepani Poon Hill Trek",
    "Ghorepani Poon Hill Trek - 9 Days",
    "Ghorepani Poon Hill Trek - 5 Days",
    "Poon Hill Trek",
    "Ghorepani Trek"
]

# Pick 5 high-res photos for Ghorepani Poon Hill
poon_sample_indices = [15, 28, 34, 40, 47]
for title in ghorepani_titles:
    for i in range(1, 6):
        src_photo = all_photos[(poon_sample_indices[i-1] * 3) % len(all_photos)] if all_photos else None
        if src_photo:
            # 1. Exact title format: "Ghorepani Poon Hill Trek 1.jpg"
            exact_name = f"{title} {i}.jpg"
            exact_path = os.path.join(dst_dir, exact_name)
            shutil.copy(src_photo, exact_path)
            
            # 2. Clean slug format: "ghorepani-poon-hill-trek-1.jpg"
            clean_name = re.sub(r'[^a-z0-9.]+', '-', exact_name.lower()).strip('-')
            clean_path = os.path.join(dst_dir, clean_name)
            shutil.copy(src_photo, clean_path)

print("Generated Ghorepani Poon Hill Trek 1..5 photos successfully.")
