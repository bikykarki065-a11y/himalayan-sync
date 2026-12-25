const fs = require('fs');
const path = require('path');

function searchInDir(dir, terms) {
  const files = fs.readdirSync(dir);
  files.forEach(f => {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      searchInDir(full, terms);
    } else if (f.endsWith('.tsx') || f.endsWith('.ts')) {
      const content = fs.readFileSync(full, 'utf8');
      terms.forEach(term => {
        if (content.toLowerCase().includes(term.toLowerCase())) {
          console.log(`Match for "${term}" in: ${full}`);
        }
      });
    }
  });
}

searchInDir('src', [
  'Request a callback',
  'Talk to a real Himalayan',
  'Why Himalayan Sync',
  'Why Choose Us',
  'Impact',
  'Initiatives',
  'shankar',
  'kiran',
  'Team'
]);
