"""Build contact sheets for a taste-deep capture. Usage: python sheet.py <siteDir>
Per page: scroll-N.jpg (8 frames each), interact.jpg (clicks, focus, form), hover.jpg (before|after pairs), mobile.jpg.
Sheets are written next to the page's data.json as sheet-*.jpg."""
import sys, os, glob, re
from PIL import Image, ImageDraw

def tile(img, w):
    r = w / img.width
    return img.resize((w, max(1, int(img.height * r))))

def label(im, text):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, min(im.width, 8 * len(text) + 10), 16], fill=(0, 0, 0))
    d.text((4, 2), text, fill=(255, 255, 255))
    return im

def grid(files, cols, w, out, names=None):
    if not files:
        return None
    tiles = []
    for i, f in enumerate(files):
        try:
            t = tile(Image.open(f).convert('RGB'), w)
        except Exception:
            continue
        tiles.append(label(t, (names[i] if names else os.path.basename(f))[:34]))
    if not tiles:
        return None
    rows = [tiles[i:i + cols] for i in range(0, len(tiles), cols)]
    rh = [max(t.height for t in r) for r in rows]
    sheet = Image.new('RGB', (cols * w + (cols + 1) * 4, sum(rh) + (len(rows) + 1) * 4), (40, 40, 40))
    y = 4
    for r, h in zip(rows, rh):
        x = 4
        for t in r:
            sheet.paste(t, (x, y)); x += w + 4
        y += h + 4
    sheet.save(out, quality=72)
    return out

def main(site):
    for pdir in sorted(glob.glob(os.path.join(site, 'pages', '*'))):
        steps = sorted(glob.glob(os.path.join(pdir, 'steps', '*.jpg')))
        for n, i in enumerate(range(0, len(steps), 8)):
            grid(steps[i:i + 8], 4, 400, os.path.join(pdir, f'sheet-scroll-{n + 1}.jpg'))
        inter = sorted(glob.glob(os.path.join(pdir, 'click-*.jpg'))) + [p for p in [os.path.join(pdir, 'focus.jpg'), os.path.join(pdir, 'form-invalid.jpg')] if os.path.exists(p)]
        for n, i in enumerate(range(0, len(inter), 8)):
            grid(inter[i:i + 8], 4, 400, os.path.join(pdir, f'sheet-interact-{n + 1}.jpg'))
        hv = sorted(glob.glob(os.path.join(pdir, 'hover-*-a.jpg')))
        pairs, names = [], []
        for a in hv:
            b = a.replace('-a.jpg', '-b.jpg')
            if os.path.exists(b):
                pairs += [a, b]; names += [re.sub(r'^hover-\d+-', '', os.path.basename(a))[:-4], 'after']
        if pairs:
            grid(pairs[:16], 4, 300, os.path.join(pdir, 'sheet-hover.jpg'), names[:16])
        mob = sorted(glob.glob(os.path.join(pdir, 'mobile', '*.jpg')))
        if mob:
            grid(mob, 7, 200, os.path.join(pdir, 'sheet-mobile.jpg'))

if __name__ == '__main__':
    main(sys.argv[1])
