const fs = require('fs');
const path = require('path');

const srcDir1 = 'C:\\Users\\kiran karki\\Desktop\\himalayan-sync photo';
const srcDir2 = 'public/baba_photos';
const dstDir = 'public/himalayan-sync-photo';

if (!fs.existsSync(dstDir)) {
  fs.mkdirSync(dstDir, { recursive: true });
}

function sanitizeFilename(filename) {
  const ext = path.extname(filename).toLowerCase();
  const nameWithoutExt = path.basename(filename, ext);
  const cleanName = nameWithoutExt
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${cleanName}${ext === '.jpeg' ? '.jpg' : ext}`;
}

const copiedFiles = new Set();
const photoMap = {};

function processDirectory(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  files.forEach(f => {
    const ext = path.extname(f).toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
      const cleanFile = sanitizeFilename(f);
      const srcPath = path.join(dir, f);
      const dstPath = path.join(dstDir, cleanFile);

      try {
        fs.copyFileSync(srcPath, dstPath);
        copiedFiles.add(cleanFile);

        // Group by prefix for trek mapping
        const prefix = cleanFile.replace(/-\d+\.(jpg|png|webp)$/, '');
        if (!photoMap[prefix]) photoMap[prefix] = [];
        const webPath = `/himalayan-sync-photo/${cleanFile}`;
        if (!photoMap[prefix].includes(webPath)) {
          photoMap[prefix].push(webPath);
        }
      } catch (e) {
        console.error(`Error copying ${f}:`, e);
      }
    }
  });
}

processDirectory(srcDir1);
processDirectory(srcDir2);

const allFilesList = Array.from(copiedFiles).map(f => `/himalayan-sync-photo/${f}`);

// Ensure default-hero.jpg exists
const defaultHeroPath = path.join(dstDir, 'default-hero.jpg');
if (!fs.existsSync(defaultHeroPath) && allFilesList.length > 0) {
  const firstReal = path.join(dstDir, Array.from(copiedFiles)[0]);
  fs.copyFileSync(firstReal, defaultHeroPath);
}

console.log(`Successfully processed and sanitized ${copiedFiles.size} photo assets into ${dstDir}`);

// Build src/data/himalayanPhotos.ts
const tsContent = `// Auto-generated Himalayan Sync Photo registry with sanitized URL-safe web paths
export const HIMALAYAN_SYNC_PHOTOS: Record<string, string[]> = ${JSON.stringify(photoMap, null, 2)};

export const ALL_HIMALAYAN_PHOTOS: string[] = ${JSON.stringify(allFilesList, null, 2)};

export const getHimalayanSyncPhotos = (slug: string, title?: string): string[] => {
  const normSlug = (slug || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const normTitle = (title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  if (HIMALAYAN_SYNC_PHOTOS[normSlug] && HIMALAYAN_SYNC_PHOTOS[normSlug].length >= 5) {
    return HIMALAYAN_SYNC_PHOTOS[normSlug].slice(0, 5);
  }

  if (HIMALAYAN_SYNC_PHOTOS[normTitle] && HIMALAYAN_SYNC_PHOTOS[normTitle].length >= 5) {
    return HIMALAYAN_SYNC_PHOTOS[normTitle].slice(0, 5);
  }

  const keys = Object.keys(HIMALAYAN_SYNC_PHOTOS);
  const matchedKey = keys.find(k => k.includes(normSlug) || normSlug.includes(k) || (normTitle && (k.includes(normTitle) || normTitle.includes(k))));
  
  if (matchedKey && HIMALAYAN_SYNC_PHOTOS[matchedKey].length >= 1) {
    const list = [...HIMALAYAN_SYNC_PHOTOS[matchedKey]];
    let idx = 0;
    while (list.length < 5) {
      list.push(ALL_HIMALAYAN_PHOTOS[(idx * 7) % ALL_HIMALAYAN_PHOTOS.length]);
      idx++;
    }
    return list.slice(0, 5);
  }

  return [
    "/himalayan-sync-photo/default-hero.jpg",
    ALL_HIMALAYAN_PHOTOS[0] || "/himalayan-sync-photo/default-hero.jpg",
    ALL_HIMALAYAN_PHOTOS[1] || "/himalayan-sync-photo/default-hero.jpg",
    ALL_HIMALAYAN_PHOTOS[2] || "/himalayan-sync-photo/default-hero.jpg",
    ALL_HIMALAYAN_PHOTOS[3] || "/himalayan-sync-photo/default-hero.jpg",
  ];
};
`;

fs.writeFileSync('src/data/himalayanPhotos.ts', tsContent);
console.log('Saved src/data/himalayanPhotos.ts successfully.');
