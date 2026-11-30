"""============================================================================
NEVAN MOTION 3D v2.0 — create_episode.py
Buat folder proyek episode 3D Motion Graphic baru dari template starter.
============================================================================"""
import argparse
import json
import re
import shutil
from pathlib import Path


def main():
    ap = argparse.ArgumentParser(description='Buat proyek episode baru Nevan Motion 3D.')
    ap.add_argument('target', help='Folder proyek tujuan')
    ap.add_argument('--judul', default='Video Motion Graphic 3D AI', help='Judul episode')
    ap.add_argument('--handle', default='@nevanmotion', help='Handle sosial media (pojok kiri atas)')
    ap.add_argument('--brand', default='N', help='Inisial logo (pojok kanan atas)')
    ap.add_argument('--mode', choices=['character', 'motion-only'], default='character',
                    help="Tipe visual: 'character' (dengan Karakter 3D Chibi) atau 'motion-only' (murni Motion Graphic 3D interaktif)")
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

    index_path = dst / 'index.html'
    html = index_path.read_text(encoding='utf-8')
    html = re.sub(r'(<body[^>]*\bdata-format=")[^"]*(")', rf'\g<1>{args.fmt}\g<2>', html, count=1)
    html = re.sub(r'(<body[^>]*\bdata-mode=")[^"]*(")', rf'\g<1>{args.mode}\g<2>', html, count=1)
    html = re.sub(r'<title>.*?</title>', f'<title>{args.judul} — Nevan Motion 3D</title>', html, count=1)
    index_path.write_text(html, encoding='utf-8')

    cfg_path = dst / 'src' / 'config.js'
    cfg = cfg_path.read_text(encoding='utf-8')
    cfg = re.sub(r"title:\s*'[^']*'", f"title: {json.dumps(args.judul, ensure_ascii=False)}", cfg, count=1)
    cfg = re.sub(r"mode:\s*'[^']*'", f"mode: '{args.mode}'", cfg, count=1)
    cfg = re.sub(r"format:\s*'[^']*'", f"format: '{args.fmt}'", cfg, count=1)
    cfg = re.sub(r"fps:\s*\d+", f"fps: {args.fps}", cfg, count=1)
    cfg = re.sub(r"handle:\s*'[^']*'", f"handle: {json.dumps(args.handle, ensure_ascii=False)}", cfg, count=1)
    cfg = re.sub(r"avatarText:\s*'[^']*'", f"avatarText: {json.dumps(args.brand[:2].upper(), ensure_ascii=False)}", cfg, count=1)
    cfg = re.sub(r"logoText:\s*'[^']*'", f"logoText: {json.dumps(args.brand[:2].upper(), ensure_ascii=False)}", cfg, count=1)
    cfg_path.write_text(cfg, encoding='utf-8')

    (dst / 'audio').mkdir(exist_ok=True)
    (dst / 'out').mkdir(exist_ok=True)

    print(f'[Nevan Motion 3D v3.2] Proyek siap di: {dst}')
    print(f'  Judul : {args.judul}')
    print(f'  Mode  : {args.mode} | Format: {args.fmt} @ {args.fps}fps | Handle: {args.handle} | Brand: {args.brand}')


if __name__ == '__main__':
    main()
