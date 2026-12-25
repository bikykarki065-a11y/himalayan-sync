const fs = require('fs');
const path = require('path');

const photoDir = 'public/himalayan-sync photo';
const files = fs.readdirSync(photoDir);

console.log(`Found ${files.length} photo files in public/himalayan-sync photo`);

// Group photos by trek prefix
const photoMap = {};

files.forEach(file => {
  if (file.endsWith('.jpg') || file.endsWith('.jpeg') || file.endsWith('.png') || file.endsWith('.webp') || file.endsWith('.JPG')) {
    // Extract trek name prefix before number
    const match = file.match(/^(.+?)\s*\d*\.(?:jpg|jpeg|png|webp|JPG)$/i);
    const prefix = match ? match[1].trim() : file;
    const slug = prefix.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    if (!photoMap[slug]) photoMap[slug] = [];
    photoMap[slug].push(`/himalayan-sync photo/${file}`);
  }
});

console.log('Grouped photo keys count:', Object.keys(photoMap).length);

const tsContent = `// Auto-generated Himalayan Sync Photo registry mapping 400+ desktop photos
export const HIMALAYAN_SYNC_PHOTOS: Record<string, string[]> = ${JSON.stringify(photoMap, null, 2)};

export const ALL_HIMALAYAN_PHOTOS: string[] = ${JSON.stringify(files.map(f => `/himalayan-sync photo/${f}`), null, 2)};

export const getHimalayanSyncPhotos = (slug: string, title?: string): string[] => {
  const normSlug = (slug || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const normTitle = (title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  // 1. Direct slug match
  if (HIMALAYAN_SYNC_PHOTOS[normSlug] && HIMALAYAN_SYNC_PHOTOS[normSlug].length >= 5) {
    return HIMALAYAN_SYNC_PHOTOS[normSlug].slice(0, 5);
  }

  // 2. Direct title match
  if (HIMALAYAN_SYNC_PHOTOS[normTitle] && HIMALAYAN_SYNC_PHOTOS[normTitle].length >= 5) {
    return HIMALAYAN_SYNC_PHOTOS[normTitle].slice(0, 5);
  }

  // 3. Partial matching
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

  // 4. Default fallback: 5 clean mountain landscape photos
  return [
    "/himalayan-sync photo/default-hero.jpg",
    ALL_HIMALAYAN_PHOTOS[0] || "/himalayan-sync photo/Ama Dablam Expedition 1.jpg",
    ALL_HIMALAYAN_PHOTOS[1] || "/himalayan-sync photo/Annapurna Circuit Trek 1.jpg",
    ALL_HIMALAYAN_PHOTOS[2] || "/himalayan-sync photo/Annapurna Circuit with Tilicho Lake 1.jpg",
    ALL_HIMALAYAN_PHOTOS[3] || "/himalayan-sync photo/baba_photo_1.jpg",
  ];
};
`;

fs.writeFileSync('src/data/himalayanPhotos.ts', tsContent);
console.log('Saved src/data/himalayanPhotos.ts successfully.');
