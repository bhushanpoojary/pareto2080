"""Extract page-marked text from a book PDF so questions can be written and checked against it.

Usage: python scripts/extract-book-text.py <book.pdf> <output.txt>
Requires: pip install pymupdf
"""
import sys
import warnings

warnings.filterwarnings("ignore")

try:
    import pymupdf
except ImportError:
    sys.exit("Install PyMuPDF first: pip install pymupdf")

if len(sys.argv) != 3:
    sys.exit(__doc__)

source, target = sys.argv[1], sys.argv[2]
document = pymupdf.open(source)
with open(target, "w", encoding="utf-8") as out:
    for index, page in enumerate(document, start=1):
        out.write(f"\n=====PAGE {index}=====\n{page.get_text()}")
print(f"Wrote {len(document)} pages to {target}")
