import os
import re
import json

def extract_strings_from_doc(filepath):
    with open(filepath, 'rb') as f:
        content = f.read()
    
    # Try UTF-16LE strings (common in Word binary compound docs)
    utf16_matches = re.findall(b'(?:[\x20-\x7E\x0A\x0D]\x00){3,}', content)
    utf16_text = [m.decode('utf-16le', errors='ignore') for m in utf16_matches]
    
    # Try ASCII strings
    ascii_matches = re.findall(b'[\x20-\x7E\x0A\x0D]{4,}', content)
    ascii_text = [m.decode('ascii', errors='ignore') for m in ascii_matches]
    
    combined = utf16_text + ascii_text
    
    lines = []
    seen = set()
    for block in combined:
        for line in block.splitlines():
            line_s = line.strip()
            # Filter metadata / header garbage
            if len(line_s) > 2 and not line_s.startswith("Normal.") and not line_s.startswith("Heading") and not line_s.startswith("Table "):
                if line_s not in seen:
                    seen.add(line_s)
                    lines.append(line_s)
                    
    return lines

input_dir = r"C:\Users\kiran karki\Desktop\iternary\iternary"
files = [f for f in os.listdir(input_dir) if f.endswith(".doc") or f.endswith(".docx")]

parsed_data = {}

for f in files:
    full_p = os.path.join(input_dir, f)
    lines = extract_strings_from_doc(full_p)
    
    raw_title = os.path.splitext(f)[0].strip()
    slug = raw_title.lower().replace("'", "").replace("+", "-and-").replace(" ", "-")
    slug = re.sub(r'[^a-z0-9\-]', '', slug).strip('-')
    
    parsed_data[slug] = {
        "fileName": f,
        "rawTitle": raw_title,
        "slug": slug,
        "rawLines": lines,
        "fullText": "\n".join(lines)
    }

print(f"Extracted {len(parsed_data)} files successfully.")

out_json = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\extractedItineraries.json"
with open(out_json, "w", encoding="utf-8") as out_f:
    json.dump(parsed_data, out_f, indent=2)

print("Saved to extractedItineraries.json")
