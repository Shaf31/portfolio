"""data.js is the list of work. After editing it, run python3 dark/build.py:
it reads the real size of every image and repacks atlas.webp, the whole (never cropped) thumbnails on the tree.
item: [file, width, height, alt, caption, place in atlas.webp or 0]"""
import json, pathlib
from PIL import Image
D = pathlib.Path(__file__).resolve().parent; R = D.parent
KIDS = {'posters': 11}  # images per client shown on the tree, 4 unless listed
raw = (D / 'data.js').read_text(); data = json.loads(raw[raw.index('{'):raw.rindex('}') + 1]); ims = []
for s in data['sectors']:
    for c in s['clients']:
        for n, item in enumerate(c['items']):
            im = Image.open(R / item[0]); item[1:3] = im.size; item[5:] = [0]
            if n < KIDS.get(s['key'], 4):
                im = Image.open(R / item[0].replace('/full/', '/thumb/')).convert('RGB'); box = 180 if n else 270
                k = min(box / im.height, box * 1.55 / im.width, 1); ims.append((item, im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)))
W, x, y, row, placed = 2600, 0, 0, 0, []
for item, im in sorted(ims, key=lambda t: -t[1].height):
    if x + im.width > W: x, y, row = 0, y + row + 4, 0
    item[5] = [x, y, im.width, im.height]; placed.append((im, x, y)); x += im.width + 4; row = max(row, im.height)
sheet = Image.new('RGB', (W, y + row))
for im, x, y in placed: sheet.paste(im, (x, y))
sheet.save(D / 'atlas.webp', quality=78, method=6); data['atlas'] = sheet.size
out = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('{"id"', '\n{"id"')
(D / 'data.js').write_text('/* The list of work. Run build.py after editing. item: [file, width, height, alt, caption, place in atlas.webp or 0] */\nconst WORK = ' + out + ';\n')
print(sum(len(c['items']) for s in data['sectors'] for c in s['clients']), 'pieces,', len(ims), 'on the tree, atlas', sheet.size)
