import win32com.client
import os
import sys

input_dir = r"C:\Users\kiran karki\Desktop\iternary\iternary"
output_dir = r"C:\Users\kiran karki\Desktop\himalayan-sync\src\data\itineraries_extracted"

os.makedirs(output_dir, exist_ok=True)

word = win32com.client.Dispatch("Word.Application")
word.Visible = False

files = os.listdir(input_dir)
print(f"Found {len(files)} files")

for f in files:
    if f.endswith(".doc") or f.endswith(".docx"):
        full_path = os.path.join(input_dir, f)
        txt_name = os.path.splitext(f)[0] + ".txt"
        out_path = os.path.join(output_dir, txt_name)
        try:
            doc = word.Documents.Open(full_path)
            text = doc.Content.Text
            with open(out_path, "w", encoding="utf-8") as out_f:
                out_f.write(text)
            doc.Close(False)
            print(f"Successfully extracted: {f} -> {txt_name}")
        except Exception as e:
            print(f"Error extracting {f}: {e}")

word.Quit()
print("Done all extractions.")
