"""============================================================================
NEVAN INK SCROLL v1.0 — create_episode.py
Buat folder proyek episode 2.5D Sumi-e Ink Wash Storytelling baru.
============================================================================"""
import argparse
import json
import re
import shutil
from pathlib import Path


def main():
    ap = argparse.ArgumentParser(description='Buat proyek episode baru Nevan Ink Scroll (Sumi-e 2.5D).')
    ap.add_argument('target', help='Folder proyek tujuan')
    ap.add_argument('--judul', default='Pantangan Hutan: Legenda Hantu Pemburu', help='Judul episode')
    ap.add_argument('--handle', default='@nevanmotion', help='Watermark handle kreator')
    ap.add_argument('--seal', default='', help='1 huruf inisial di cap stempel merah Hanko (default huruf pertama handle)')
    ap.add_argument('--format', dest='fmt', choices=['9x16', '16x9'], default='9x16', help='Rasio kanvas')
    ap.add_argument('--fps', type=int, choices=[30, 60], default=60, help='FPS render default')
    ap.add_argument('--force', action='store_true', help='Timpa jika folder sudah ada')
    args = ap.parse_args()

    skill_dir = Path(__file__).resolve().parent.parent
    starter = skill_dir / 'assets' / 'starter'
    if not starter.exists():
        raise SystemExit(f'GAGAL: template starter tidak ditemukan di {starter}')

    dst = Path(args.target).resolve()
    if dst.exists():
        if not args.force:
            raise SystemExit(f'GAGAL: folder {dst} sudah ada. Gunakan --force atau pilih nama folder lain.')
        shutil.rmtree(dst)

    shutil.copytree(starter, dst)

    seal_char = (args.seal.strip()[:1] or args.handle.lstrip('@')[:1] or 'N').upper()

    index_path = dst / 'index.html'
    html = index_path.read_text(encoding='utf-8')
    html = re.sub(r'(<body[^>]*\bdata-format=")[^"]*(")', rf'\g<1>{args.fmt}\g<2>', html, count=1)
    html = re.sub(r'<title>.*?</title>', f'<title>{args.judul} — Nevan Ink Scroll</title>', html, count=1)
    index_path.write_text(html, encoding='utf-8')

    cfg_path = dst / 'src' / 'config.js'
    cfg = cfg_path.read_text(encoding='utf-8')
    cfg = re.sub(r"title:\s*'[^']*'", f"title: {json.dumps(args.judul, ensure_ascii=False)}", cfg, count=1)
    cfg = re.sub(r"format:\s*'[^']*'", f"format: '{args.fmt}'", cfg, count=1)
    cfg = re.sub(r"fps:\s*\d+", f"fps: {args.fps}", cfg, count=1)
    cfg = re.sub(r"handle:\s*'[^']*'", f"handle: {json.dumps(args.handle, ensure_ascii=False)}", cfg, count=1)
    cfg = re.sub(r"sealChar:\s*'[^']*'", f"sealChar: {json.dumps(seal_char, ensure_ascii=False)}", cfg, count=1)
    cfg_path.write_text(cfg, encoding='utf-8')

    (dst / 'audio').mkdir(exist_ok=True)
    (dst / 'assets').mkdir(exist_ok=True)
    (dst / 'out').mkdir(exist_ok=True)

    print(f'[Nevan Ink Scroll v1.0] Proyek siap di: {dst}')
    print(f'  Judul : {args.judul}')
    print(f'  Format: {args.fmt} @ {args.fps}fps | Handle: {args.handle} (Hanko: {seal_char})')


if __name__ == '__main__':
    main()
