import os
import shutil
import re

src_dir = r"C:\Users\kiran karki\Desktop\himalayan-sync photo"
dst_dir = r"public\himalayan-sync-photo"

os.makedirs(dst_dir, exist_ok=True)

if os.path.exists(src_dir):
    files = os.listdir(src_dir)
    print(f"Found {len(files)} files in source photo directory.")
    
    count = 0
    for f in files:
        if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
            src_path = os.path.join(src_dir, f)
            
            # Copy exact filename
            dst_exact = os.path.join(dst_dir, f)
            shutil.copy(src_path, dst_exact)
            
            # Copy sanitized filename
            clean_name = re.sub(r'[^a-z0-9.]+', '-', f.lower()).strip('-')
            dst_clean = os.path.join(dst_dir, clean_name)
            shutil.copy(src_path, dst_clean)
            
            count += 1
            
    print(f"Copied {count} files as both exact and sanitized filenames into {dst_dir}")

# Make sure default-hero.jpg exists
default_hero = os.path.join(dst_dir, "default-hero.jpg")
if not os.path.exists(default_hero):
    all_dst = os.listdir(dst_dir)
    if all_dst:
        shutil.copy(os.path.join(dst_dir, all_dst[0]), default_hero)
        print("Created default-hero.jpg")
