const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const folder = "C:\\Users\\kiran karki\\Desktop\\himalayan-sync photo";
const files = [
  { name: "Himalayan_Sync_Privacy_Policy.docx", out: "privacy-policy.json" },
  { name: "Himalayan_Sync_Terms_and_Conditions.docx", out: "terms-and-conditions.json" },
  { name: "Himalayan_Sync_Liability_Waiver.docx", out: "liability-waiver.json" }
];

const tempDir = path.join(__dirname, 'temp_docx');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const outDir = path.join(__dirname, '..', 'src', 'data', 'legal');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

files.forEach(({ name, out }) => {
  const docxPath = path.join(folder, name);
  const targetXmlDir = path.join(tempDir, path.parse(name).name);
  if (!fs.existsSync(targetXmlDir)) fs.mkdirSync(targetXmlDir, { recursive: true });
  
  execSync(`tar -xf "${docxPath}" -C "${targetXmlDir}" word/document.xml`);
  const xmlContent = fs.readFileSync(path.join(targetXmlDir, 'word', 'document.xml'), 'utf-8');
  
  // Extract paragraphs: <w:p[\s>].*?<\/w:p>
  const pMatches = xmlContent.match(/<w:p[\s>].*?<\/w:p>/gs) || [];
  const paragraphs = [];
  
  pMatches.forEach(p => {
    // Extract text in <w:t> tags
    const tMatches = p.match(/<w:t[\s>][^<]*<\/w:t>/g) || [];
    const text = tMatches.map(t => {
      return t.replace(/^<w:t[^>]*>/, '').replace(/<\/w:t>$/, '');
    }).join('');
    
    const trimmed = text.trim();
    if (trimmed) {
      paragraphs.push(trimmed);
    }
  });

  const fullText = paragraphs.join('\n\n');
  fs.writeFileSync(path.join(outDir, out), JSON.stringify({ title: name, paragraphs, fullText }, null, 2));
  console.log(`Processed ${name}: ${paragraphs.length} paragraphs.`);
});
