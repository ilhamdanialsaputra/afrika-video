#!/usr/bin/env python3
"""Prabangun aset sekali sebelum render (deterministik): tekstur kertas, sobekan, bayangan,
dan lapisan depan foto (topeng gradien) untuk parallax. Hasil di assets/_gen/. Butuh Pillow."""
import os, re, random, json
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageOps

A, G = 'assets', 'assets/_gen'
os.makedirs(G, exist_ok=True)
rnd = random.Random(1945)

def noise(w, h, lo, hi, scale):
    sw, sh = w // scale, h // scale
    im = Image.frombytes('L', (sw, sh), bytes(rnd.randint(lo, hi) for _ in range(sw * sh)))
    return im.resize((w, h), Image.BICUBIC)

def paper(name, base, amp):
    w, h = 1920, 1080
    n = ImageChops.add(noise(w, h, 128 - amp, 128 + amp, 3), noise(w, h, 128 - amp * 2, 128 + amp * 2, 40), 1, -128)
    ch = [n.point(lambda v, b=b: max(0, min(255, b + v - 128))) for b in base]
    Image.merge('RGB', ch).save(f'{G}/{name}.jpg', quality=88)

def jagged(x0, y0, x1, y1, step, amp):
    n = max(2, int(max(abs(x1 - x0), abs(y1 - y0)) / step))
    pts = []
    for i in range(n):
        k = i / n
        pts.append((x0 + (x1 - x0) * k + rnd.uniform(-amp, amp), y0 + (y1 - y0) * k + rnd.uniform(-amp, amp)))
    return pts

def torn():
    w, h, m = 1000, 640, 14
    mask = Image.new('L', (w, h), 0)
    poly = jagged(m, m, w - m, m, 12, 7) + jagged(w - m, m, w - m, h - m, 12, 7) + jagged(w - m, h - m, m, h - m, 12, 7) + jagged(m, h - m, m, m, 12, 7)
    ImageDraw.Draw(mask).polygon(poly, fill=255)
    tex = noise(w, h, 222, 245, 2)
    im = Image.merge('RGB', (tex, tex.point(lambda v: v - 6), tex.point(lambda v: v - 18)))
    im.putalpha(mask)
    im.save(f'{G}/torn.png')

def shadow():
    w, h = 500, 340
    a = Image.new('L', (w, h), 0)
    ImageDraw.Draw(a).rectangle((50, 50, w - 50, h - 50), fill=150)
    a = a.filter(ImageFilter.GaussianBlur(20))
    im = Image.new('RGB', (w, h), (10, 8, 5)); im.putalpha(a)
    im.save(f'{G}/shadow.png')

def layers():
    src = open('timeline.js', encoding='utf-8').read()
    # ph('file.jpg', ..., {depth:'x,y'}) : titik fokus tokoh (persen) untuk lapisan depan
    want = dict(re.findall(r"'([\w-]+\.(?:jpg|png))'[^\n]*?depth:\s*'([\d,]+)'", src))
    made = []
    for f, focus in want.items():
        p = f'{A}/{f}'
        if not os.path.exists(p):
            continue
        im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
        im.thumbnail((1400, 1400))
        w, h = im.size
        fx, fy = [int(v) / 100 for v in focus.split(',')]
        m = Image.new('L', (w // 4, h // 4), 0)
        mw, mh = m.size
        ImageDraw.Draw(m).ellipse((mw * (fx - .30), mh * (fy - .36), mw * (fx + .30), mh * (fy + .62)), fill=255)
        m = m.filter(ImageFilter.GaussianBlur(mw * .07)).resize((w, h), Image.BICUBIC)
        stem = f.rsplit('.', 1)[0]
        fg = im.copy(); fg.putalpha(m)
        fg.save(f'{G}/{stem}-fg.webp', quality=88, method=4)
        im.filter(ImageFilter.GaussianBlur(max(2, w / 420))).save(f'{G}/{stem}-bg.jpg', quality=86)
        made.append(f)
    return made

paper('paper', (239, 233, 220), 2)
paper('coal', (24, 24, 22), 1)
torn(); shadow()
made = layers()
with open(f'{G}/manifest.js', 'w') as fh:
    fh.write('window.GEN=' + json.dumps({'layers': made}) + ';\n')
print('prabangun selesai:', len(made), 'foto berlapis')
