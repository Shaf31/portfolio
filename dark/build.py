"""Rebuilds data.js and atlas.webp from the Bold work pages. Run from anywhere: python3 dark/build.py"""
import re, html, json, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
SECTORS = [('kvs', 'KVs'), ('social', 'Social Media'), ('posters', 'Posters'), ('retouching', 'Retouching'), ('logos', 'Logos & Marks'), ('packaging', 'Packaging')]
KIDS = {'posters': 11}  # images per client shown on the tree, 4 unless listed
out, tiles = [], []
for key, name in SECTORS:
    page, clients = (R / f'work-{key}.html').read_text(), []
    for m in re.finditer(r'<div class="client-block[^"]*" id="([^"]+)"><h2[^>]*><span>(.*?)</span>.*?</h2>(.*?)</button></div></div>', page, re.S):
        items = []
        for b in re.finditer(r'data-full="([^"]+)".*?<img src="([^"]+)".*?alt="([^"]*)"', m[3], re.S):
            w, h = Image.open(R / b[1]).size
            alt = html.unescape(b[3]); cap = alt.split(': ', 1)[1] if ': ' in alt else ''
            item = [b[1], w, h, alt, cap[:1].upper() + cap[1:], 0]
            if len(items) < KIDS.get(key, 4): tiles.append((item, R / b[2], 270 if not items else 180))
            items.append(item)
        clients.append({'id': m[1], 'name': html.unescape(m[2]), 'items': items})
    out.append({'key': key, 'name': name, 'clients': clients})
# whole images, never cropped, packed in rows
W, x, y, row, placed = 2600, 0, 0, 0, []
ims = []
for item, src, box in tiles:
    im = Image.open(src).convert('RGB'); s = min(box / im.height, box * 1.55 / im.width, 1); ims.append((item, im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)))
for item, im in sorted(ims, key=lambda t: -t[1].height):
    if x + im.width > W: x, y, row = 0, y + row + 4, 0
    item[5] = [x, y, im.width, im.height]; placed.append((im, x, y)); x += im.width + 4; row = max(row, im.height)
sheet = Image.new('RGB', (W, y + row))
for im, x, y in placed: sheet.paste(im, (x, y))
sheet.save(R / 'dark/atlas.webp', quality=78, method=6)
data = json.dumps({'atlas': sheet.size, 'sectors': out}, ensure_ascii=False, separators=(',', ':')).replace('{"id"', '\n{"id"')
(R / 'dark/data.js').write_text('/* Made by build.py. item: [file, width, height, alt, caption, place in atlas.webp or 0] */\nconst WORK = ' + data + ';\n')
print(sum(len(c['items']) for s in out for c in s['clients']), 'pieces,', len(tiles), 'on the tree, atlas', sheet.size)
