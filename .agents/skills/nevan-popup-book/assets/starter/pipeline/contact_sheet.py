"""============================================================================
NEVAN POP-UP BOOK 3D PIPELINE — contact_sheet.py
Susun lembar kontak QA resolusi tajam dari folder out/_shots_<tag>.
Mendukung rasio 16:9 maupun 9:16 secara otomatis.
Pakai: python pipeline/contact_sheet.py [tag] [--zona]
============================================================================"""
import json
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
TAG = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else 'qa'
SHOW_ZONA = '--zona' in sys.argv

shots_dir = ROOT / 'out' / f'_shots_{TAG}'
manifest_path = shots_dir / 'manifest.json'
if not manifest_path.exists():
    raise SystemExit(f'GAGAL: {manifest_path} belum ada. Jalankan `node pipeline/capture.cjs {TAG}` dulu.')

manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
if not manifest:
    raise SystemExit('GAGAL: manifest kosong.')

sample = Image.open(shots_dir / manifest[0]['file'])
sw, sh = sample.size
is_landscape = sw > sh

cols = 2 if (is_landscape and len(manifest) <= 6) else min(3, max(2, math.ceil(math.sqrt(len(manifest)))))
rows = math.ceil(len(manifest) / cols)
thumb_w = 560 if is_landscape else 360
thumb_h = int(round(thumb_w * (sh / sw)))
pad = 16
header_h = 32

sheet = Image.new('RGB', (cols * (thumb_w + pad) + pad, rows * (thumb_h + header_h + pad) + pad), (12, 15, 20))
draw = ImageDraw.Draw(sheet)

try:
    font = ImageFont.truetype('segoeui.ttf', 15)
except Exception:
    font = ImageFont.load_default()

for idx, item in enumerate(manifest):
    r, c = divmod(idx, cols)
    x = pad + c * (thumb_w + pad)
    y = pad + r * (thumb_h + header_h + pad)

    im = Image.open(shots_dir / item['file']).convert('RGB').resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
    if SHOW_ZONA:
        d = ImageDraw.Draw(im)
        lines = [(0.86, (244, 201, 93))] if is_landscape else [(0.09, (239, 68, 68)), (0.72, (244, 201, 93)), (0.79, (239, 68, 68))]
        for frac, col in lines:
            yy = int(thumb_h * frac)
            d.line([(0, yy), (thumb_w, yy)], fill=col, width=2)

    sheet.paste(im, (x, y + header_h))
    lbl = f"t={item['t']:.2f}s | {item.get('sceneId', '')} ({item.get('env', '')})"
    draw.text((x + 4, y + 7), lbl, fill=(235, 228, 212), font=font)

out_name = f'{TAG}_zona.jpg' if SHOW_ZONA else f'{TAG}.jpg'
out_path = ROOT / 'out' / out_name
sheet.save(out_path, quality=92)
print(f'[Nevan Pop-Up Book Sheet] LULUS {len(manifest)} frame -> {out_path}')
