"""============================================================================
NEVAN PIXEL STORY v1.0 — install_global.py
Salin skill nevan-pixel-story ke direktori global Antigravity agar tersedia di semua workspace.
============================================================================"""
import shutil
from pathlib import Path


def main():
    skill_dir = Path(__file__).resolve().parent.parent
    targets = [
        Path.home() / '.gemini' / 'antigravity' / 'skills' / 'nevan-pixel-story',
        Path.home() / '.agents' / 'skills' / 'nevan-pixel-story',
    ]
    for dst in targets:
        dst.parent.mkdir(parents=True, exist_ok=True)
        if dst.exists():
            shutil.rmtree(dst)
        shutil.copytree(skill_dir, dst)
        print(f'[install_global] Terpasang -> {dst}')


if __name__ == '__main__':
    main()
