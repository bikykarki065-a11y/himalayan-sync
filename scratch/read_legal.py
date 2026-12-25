import zipfile
import xml.etree.ElementTree as ET
import os

def extract_text(docx_path):
    if not os.path.exists(docx_path):
        return f"File not found: {docx_path}"
    with zipfile.ZipFile(docx_path) as z:
        xml_content = z.read('word/document.xml')
    tree = ET.fromstring(xml_content)
    paragraphs = []
    for p in tree.iter():
        if p.tag.endswith('}p'):
            p_text = ''.join(e.text for e in p.iter() if e.tag.endswith('}t') and e.text)
            if p_text.strip():
                paragraphs.append(p_text.strip())
    return '\n\n'.join(paragraphs)

folder = r"C:\Users\kiran karki\Desktop\himalayan-sync photo"
files = [
    "Himalayan_Sync_Privacy_Policy.docx",
    "Himalayan_Sync_Terms_and_Conditions.docx",
    "Himalayan_Sync_Liability_Waiver.docx"
]

out_folder = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\legal"
os.makedirs(out_folder, exist_ok=True)

for fname in files:
    full_path = os.path.join(folder, fname)
    txt = extract_text(full_path)
    base = os.path.splitext(fname)[0]
    out_file = os.path.join(out_folder, base + ".txt")
    with open(out_file, "w", encoding="utf-8") as f:
        f.write(txt)
    print(f"Wrote {out_file} (length {len(txt)})")
