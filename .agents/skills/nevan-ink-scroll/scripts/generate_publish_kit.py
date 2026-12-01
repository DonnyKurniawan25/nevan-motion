"""============================================================================
NEVAN NOIR STORY 2.5D v1.0 — generate_publish_kit.py
Wrapper CLI untuk membuat file publikasi siap lampir ke ChatGPT (out/publikasi-chatgpt.md).
============================================================================"""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def main():
    ap = argparse.ArgumentParser(description='Generate paket publikasi ChatGPT untuk episode Nevan Noir Story 2.5D.')
    ap.add_argument('episode_dir', help='Folder proyek episode target')
    ap.add_argument('--cta', default='', help='Override kata kunci CTA')
    ap.add_argument('--out', default='publikasi-chatgpt.md', help='Nama file output di out/')
    args = ap.parse_args()

    ep_dir = Path(args.episode_dir).resolve()
    if not ep_dir.exists():
        raise SystemExit(f'GAGAL: folder episode tidak ditemukan: {ep_dir}')

    skill_dir = Path(__file__).resolve().parent.parent
    src_script = skill_dir / 'assets' / 'starter' / 'pipeline' / 'publish_kit.py'
    dst_script = ep_dir / 'pipeline' / 'publish_kit.py'
    dst_script.parent.mkdir(parents=True, exist_ok=True)
    if src_script.exists():
        shutil.copy2(src_script, dst_script)

    cmd = [sys.executable, str(dst_script), '--out', args.out]
    if args.cta:
        cmd.extend(['--cta', args.cta])
    subprocess.run(cmd, cwd=str(ep_dir), check=True)


if __name__ == '__main__':
    main()
