"""============================================================================
NEVAN MOTION 3D PIPELINE — contact_sheet.py
Susun lembar kontak QA dari folder out/_shots_<tag> (+ opsional garis zona aman).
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

cols = min(4, max(2, math.ceil(math.sqrt(len(manifest)))))
rows = math.ceil(len(manifest) / cols)

sample = Image.open(shots_dir / manifest[0]['file'])
sw, sh = sample.size
thumb_w = 360
thumb_h = int(round(thumb_w * (sh / sw)))
pad = 16
header_h = 34

sheet = Image.new('RGB', (cols * (thumb_w + pad) + pad, rows * (thumb_h + header_h + pad) + pad), (15, 23, 42))
draw = ImageDraw.Draw(sheet)

try:
    font = ImageFont.truetype('segoeui.ttf', 15)
except Exception:
    font = ImageFont.load_default()

cfg_txt = (ROOT / 'src' / 'config.js').read_text(encoding='utf-8') if (ROOT / 'src' / 'config.js').exists() else ''
IS_MOTION_ONLY = ("'motion-only'" in cfg_txt) or ('"motion-only"' in cfg_txt)

for idx, item in enumerate(manifest):
    r, c = divmod(idx, cols)
    x = pad + c * (thumb_w + pad)
    y = pad + r * (thumb_h + header_h + pad)

    im = Image.open(shots_dir / item['file']).convert('RGB').resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
    if SHOW_ZONA and sh > sw:
        d = ImageDraw.Draw(im)
        ui_bot = 0.712 if IS_MOTION_ONLY else 0.45
        for frac, col in [(0.092, (239, 68, 68)), (0.155, (16, 185, 129)), (ui_bot, (16, 185, 129)), (0.72, (245, 158, 11)), (0.785, (239, 68, 68))]:
            yy = int(thumb_h * frac)
            d.line([(0, yy), (thumb_w, yy)], fill=col, width=2)

    sheet.paste(im, (x, y + header_h))
    lbl = f"t={item['t']:.2f}s | {item.get('sceneId', '')} ({item.get('env', '')})"
    draw.text((x + 4, y + 8), lbl, fill=(226, 232, 240), font=font)

out_name = f'{TAG}_zona.jpg' if SHOW_ZONA else f'{TAG}.jpg'
out_path = ROOT / 'out' / out_name
sheet.save(out_path, quality=90)
print(f'[Nevan Motion 3D Sheet] LULUS {len(manifest)} frame -> {out_path}')
