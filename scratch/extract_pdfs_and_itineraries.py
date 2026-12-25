import os, sys, glob

# Try importing PDF readers
reader_name = None
for mod in ["fitz", "pypdf", "PyPDF2", "pdfplumber"]:
    try:
        __import__(mod)
        reader_name = mod
        break
    except Exception:
        pass

print("PDF Reader:", reader_name)

def extract_pdf(path):
    if reader_name == "fitz":
        import fitz
        doc = fitz.open(path)
        return "\n".join(page.get_text("text") for page in doc)
    elif reader_name in ("pypdf", "PyPDF2"):
        mod = __import__(reader_name)
        r = mod.PdfReader(path)
        return "\n".join((p.extract_text() or "") for p in r.pages)
    elif reader_name == "pdfplumber":
        import pdfplumber
        with pdfplumber.open(path) as pdf:
            return "\n".join((p.extract_text() or "") for p in pdf.pages)
    return "[NO_PDF_READER]"

downloads = r"C:\Users\kiran karki\Downloads"
pdfs = [
    "Himalayan_Luxury_and_Adventure_Master_Catalog.pdf",
    "Himalayan Sync Treks — Group-Size Slot Pricing Matrix.pdf",
    "Himalayan Sync Treks — Nepal 3-Tier Market Pricing & Margin Matrix.pdf",
]

out_dir = r"C:\Users\kiran karki\Desktop\himalayan-sync\scratch"
os.makedirs(out_dir, exist_ok=True)

with open(os.path.join(out_dir, "downloads_pdfs.txt"), "w", encoding="utf-8") as f:
    for name in pdfs:
        p = os.path.join(downloads, name)
        f.write(f"\n{'='*80}\nFILE: {name}\nEXISTS: {os.path.exists(p)}\n{'='*80}\n")
        if os.path.exists(p):
            f.write(extract_pdf(p))

iternary_dir = r"C:\Users\kiran karki\Desktop\iternary"
with open(os.path.join(out_dir, "iternary_manifest.txt"), "w", encoding="utf-8") as f:
    for root, dirs, files in os.walk(iternary_dir):
        for fn in sorted(files):
            fp = os.path.join(root, fn)
            f.write(f"{fp}\t{os.path.getsize(fp)}\n")

print("Done!")
