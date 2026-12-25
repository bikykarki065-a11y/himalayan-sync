import os
import re

def extract_text_from_doc(filepath):
    with open(filepath, 'rb') as f:
        content = f.read()
    
    # Extract UTF-16LE strings (common in Word binary docs)
    utf16_matches = re.findall(b'(?:[\x20-\x7E\x0A\x0D]\x00){3,}', content)
    utf16_text = [m.decode('utf-16le', errors='ignore') for m in utf16_matches]
    
    # Extract ASCII strings
    ascii_matches = re.findall(b'[\x20-\x7E\x0A\x0D]{4,}', content)
    ascii_text = [m.decode('ascii', errors='ignore') for m in ascii_matches]
    
    combined = utf16_text + ascii_text
    
    # Clean up and filter
    lines = []
    seen = set()
    for block in combined:
        for line in block.splitlines():
            line_s = line.strip()
            # Filter garbage strings
            if len(line_s) > 2 and not line_s.startswith("Normal.") and not line_s.startswith("Heading"):
                if line_s not in seen:
                    seen.add(line_s)
                    lines.append(line_s)
                    
    return "\n".join(lines)

input_dir = r"C:\Users\kiran karki\Desktop\iternary\iternary"
output_dir = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\itineraries_text"
os.makedirs(output_dir, exist_ok=True)

files = os.listdir(input_dir)
for f in files:
    if f.endswith(".doc") or f.endswith(".docx"):
        full_p = os.path.join(input_dir, f)
        txt = extract_text_from_doc(full_p)
        txt_name = os.path.splitext(f)[0].strip() + ".txt"
        out_p = os.path.join(output_dir, txt_name)
        with open(out_p, "w", encoding="utf-8") as out_f:
            out_f.write(txt)
        print(f"Extracted {txt_name}: {len(txt)} chars")

print("All pure text extractions completed!")
