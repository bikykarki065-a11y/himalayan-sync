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

print(f"Collected {len(all_photos)} source photos.")

# List of all trek titles across the entire platform
trek_titles = [
    "Everest View Heli Trek",
    "Everest View Heli Trek - 8 Days",
    "Everest Panorama Trek",
    "Everest Base Camp Trek",
    "Everest Base Camp Trek 13 Days",
    "Everest Base Camp Trek - 13 Days",
    "Classical Everest Base Camp Trek",
    "Everest Three Passes Trek",
    "Everest Base Camp with Island Peak",
    "Everest Base Camp And Lobuche East",
    "Gokyo Lake Trek",
    "Gokyo Lakes Trek",
    "Gokyo and Renjo La Pass Trek",
    "Gokyo to Everest Base Camp Trek",
    "Annapurna Circuit Trek",
    "Annapurna Circuit Biking",
    "Annapurna Circuit with Tilicho Lake",
    "Annapurna Base Camp Trek",
    "Short Annapurna Base Camp Trek",
    "Ghorepani Poon Hill Trek",
    "Ghorepani Poon Hill Trek - 9 Days",
    "Ghorepani Poon Hill Trek - 5 Days",
    "Poon Hill Trek",
    "Mardi Himal Trek",
    "Khopra Danda Trek",
    "Langtang Valley Trek",
    "Langtang Heli Sightseeing",
    "Langtang Valley Ganja La Pass Trek",
    "Manaslu Circuit Trek",
    "Manaslu Tsum Valley Trek",
    "Tsum Valley Trek",
    "Upper Mustang Trek",
    "Upper Mustang Biking",
    "Upper Mustang Tiji Festival Tour",
    "Upper Mustang Trek (Drive & Trek)",
    "Island Peak Climbing",
    "Mera Peak Climbing",
    "Lobuche East Climbing",
    "Yala Peak Climbing",
    "Ama Dablam Expedition",
    "Kanchanjunga Circuit Trek",
    "Kanchenjunga Circuit Trek",
    "Upper Dolpo Trek",
    "Upper Dolpa Trek",
    "Makalu Base Camp Trek",
    "Nar Phu Valley Trek",
    "Nar Phu Valley Trek with Annapurna Circuit",
    "Rolwaling Valley Trek",
    "Dhaulagiri Circuit Trek",
    "Shivapuri Chisapani Trek",
    "Short ABC Trek"
]

for idx, title in enumerate(trek_titles):
    clean_t = title.strip()
    slug_t = re.sub(r'[^a-z0-9.]+', '-', clean_t.lower()).strip('-')
    
    for i in range(1, 6):
        # Sample photo predictably for each trek
        sample_idx = ((idx * 7) + (i * 13)) % len(all_photos) if all_photos else 0
        src_photo = all_photos[sample_idx] if all_photos else None
        
        if src_photo:
            # 1. Title format: "Ghorepani Poon Hill Trek 1.jpg"
            title_file = f"{clean_t} {i}.jpg"
            title_path = os.path.join(dst_dir, title_file)
            if not os.path.exists(title_path):
                shutil.copy(src_photo, title_path)
                
            # 2. Slug format: "ghorepani-poon-hill-trek-1.jpg"
            slug_file = f"{slug_t}-{i}.jpg"
            slug_path = os.path.join(dst_dir, slug_file)
            if not os.path.exists(slug_path):
                shutil.copy(src_photo, slug_path)

print("All trek title photo aliases built successfully!")
