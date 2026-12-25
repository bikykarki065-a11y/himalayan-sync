const fs = require('fs');

const dir = 'public/himalayan-sync-photo';
const files = fs.readdirSync(dir);

console.log('Total files in public/himalayan-sync-photo:', files.length);

const keywords = ['poon', 'ghorepani', 'hill', 'everest', 'annapurna', 'gokyo', 'langtang', 'manaslu', 'mustang', 'mardi', 'kanchenjunga', 'ama', 'island', 'mera', 'lobuche'];

keywords.forEach(kw => {
  const matches = files.filter(f => f.toLowerCase().includes(kw));
  console.log(`\n=== Keyword '${kw}' (${matches.length} files) ===`);
  matches.slice(0, 15).forEach(m => console.log('  ', m));
});
