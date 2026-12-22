"""New PDF version: python3 assets/pdf/build.py path/to/new.pdf   (needs pypdf, pypdfium2, pillow)
Writes a lighter copy for download (Cloudflare Pages refuses files over 25 MiB) and one image per page for the previews.
If the page count or sections change, also update PDF in dark/dark.js, the copy in index.html, and calm/preview.html and calm/download.html."""
import io, pathlib, sys
import pypdfium2
from PIL import Image
from pypdf import PdfWriter
A = pathlib.Path(__file__).resolve().parent; src = sys.argv[1]; w = PdfWriter(clone_from=src)
for o in w._objects:
    if hasattr(o, 'get') and o.get('/Subtype') == '/Image' and o.get('/Filter') == '/DCTDecode' and len(o._data) > 30000 and o.get('/SMask') is None:
        im = Image.open(io.BytesIO(o._data)); b = io.BytesIO()
        if im.mode == 'RGB':
            im.save(b, 'JPEG', quality=82, optimize=True, progressive=True)
            if b.tell() < len(o._data) * .95: o._data = b.getvalue()
doc = pypdfium2.PdfDocument(src); (A / 'pages').mkdir(exist_ok=True)
for old in (A / 'pages').glob('*.webp'): old.unlink()
for i, page in enumerate(doc, 1): page.render(scale=1920 / page.get_width()).to_pil().convert('RGB').save(A / f'pages/{i:03}.webp', quality=80, method=4)
out = A / 'Elshafey-Ahmed-Portfolio.pdf'; w.write(out); mb = out.stat().st_size / 1048576
print(len(doc), 'pages,', round(mb, 1), 'MiB', '' if mb < 25 else '  TOO BIG for Cloudflare, lower the quality')
