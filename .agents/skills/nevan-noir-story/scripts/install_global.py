"""============================================================================
NEVAN NOIR STORY 2.5D v1.0 — install_global.py
Menyalin skill nevan-noir-story ke ~/.gemini/config/skills/nevan-noir-story.
============================================================================"""
import shutil
from pathlib import Path


def main():
    src = Path(__file__).resolve().parent.parent
    dst = Path.home() / '.gemini' / 'config' / 'skills' / 'nevan-noir-story'
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    print(f'[Nevan Noir Story 2.5D v1.0] Skill terpasang global di: {dst}')


if __name__ == '__main__':
    main()
