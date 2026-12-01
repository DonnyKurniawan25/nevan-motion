"""============================================================================
NEVAN MOTION 3D PIPELINE — build_all.py
Jalankan seluruh rantai produksi otomatis dalam 1 perintah:
  audit -> capture + contact sheet -> synth audio -> master audio -> render paralel -> mux MP4
Pakai:
  python pipeline/build_all.py --ver v1 --fps 30 --segments 2 --out final-v1.mp4
============================================================================"""
import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PIPE = ROOT / 'pipeline'


def run(cmd):
    print('>>', ' '.join(str(c) for c in cmd))
    subprocess.run(cmd, cwd=str(ROOT), check=True)


def main():
    ap = argparse.ArgumentParser(description='Bangun video 3D Motion Graphic lengkap sampai MP4.')
    ap.add_argument('--ver', default='v1', help='Label versi render')
    ap.add_argument('--fps', type=int, default=30, choices=[30, 60], help='FPS target (30 atau 60)')
    ap.add_argument('--segments', type=int, default=2, help='Jumlah worker Chrome paralel (1-4)')
    ap.add_argument('--out', default='', help='Nama file MP4 akhir di folder out/')
    ap.add_argument('--skip-sheet', action='store_true', help='Lewati capture lembar kontak')
    ap.add_argument('--skip-publish', action='store_true', help='Lewati pembuatan out/publikasi-chatgpt.md')
    args = ap.parse_args()

    out_name = args.out or f'motion-3d-{args.ver}.mp4'
    segs = max(1, min(4, args.segments))

    run(['node', str(PIPE / 'audit.cjs')])
    if not args.skip_sheet:
        run(['node', str(PIPE / 'capture.cjs'), f'qa_{args.ver}'])
        run([sys.executable, str(PIPE / 'contact_sheet.py'), f'qa_{args.ver}', '--zona'])

    run([sys.executable, str(PIPE / 'synth_audio.py')])
    run([sys.executable, str(PIPE / 'master_audio.py')])

    # Render segmen secara paralel!
    print(f'>> Menjalankan {segs} worker render paralel @ {args.fps}fps...')
    procs = []
    for i in range(segs):
        p = subprocess.Popen(
            ['node', str(PIPE / 'render_video.cjs'), args.ver, str(i), str(segs), str(args.fps)],
            cwd=str(ROOT),
        )
        procs.append(p)
    for idx, p in enumerate(procs):
        rc = p.wait()
        if rc != 0:
            raise SystemExit(f'GAGAL: worker render segmen {idx} keluar dengan kode {rc}')

    run([sys.executable, str(PIPE / 'mux_final.py'), args.ver, out_name])

    if not args.skip_publish and (PIPE / 'publish_kit.py').exists():
        run([sys.executable, str(PIPE / 'publish_kit.py')])


if __name__ == '__main__':
    main()
