"""============================================================================
NEVAN POP-UP BOOK 3D v1.0 — install_global.py
Menyalin skill nevan-popup-book ke ~/.gemini/config/skills/nevan-popup-book.
============================================================================"""
import shutil
from pathlib import Path


def main():
    src = Path(__file__).resolve().parent.parent
    dst = Path.home() / '.gemini' / 'config' / 'skills' / 'nevan-popup-book'
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    print(f'[Nevan Pop-Up Book 3D v1.0] Skill terpasang global di: {dst}')


if __name__ == '__main__':
    main()
