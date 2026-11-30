"""============================================================================
NEVAN MOTION 3D v3.3 — install_global.py
Menyalin skill nevan-motion-3d ke ~/.gemini/config/skills/nevan-motion-3d.
============================================================================"""
import shutil
from pathlib import Path


def main():
    src = Path(__file__).resolve().parent.parent
    dst = Path.home() / '.gemini' / 'config' / 'skills' / 'nevan-motion-3d'
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    print(f'[Nevan Motion 3D v3.3] Skill terpasang global di: {dst}')


if __name__ == '__main__':
    main()
