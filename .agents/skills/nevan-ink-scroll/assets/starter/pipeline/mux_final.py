"""============================================================================
NEVAN MOTION 3D PIPELINE — mux_final.py
Gabungkan segmen video + mux audio master AAC 192k + verifikasi A/V sync & decode.
Pakai: python pipeline/mux_final.py <ver> [nama-output.mp4]
============================================================================"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VER = sys.argv[1] if len(sys.argv) > 1 else 'v1'
OUT_NAME = sys.argv[2] if len(sys.argv) > 2 else f'motion-3d-{VER}.mp4'

out_dir = ROOT / 'out'
segs = sorted(out_dir.glob(f'seg-{VER}-*.mp4'), key=lambda p: int(p.stem.split('-')[-1]))
if not segs:
    raise SystemExit(f'GAGAL: tidak ada seg-{VER}-*.mp4 di {out_dir}')

audio = ROOT / 'audio' / 'mix.wav'
if not audio.exists():
    raise SystemExit(f'GAGAL: {audio} belum ada. Jalankan `python pipeline/master_audio.py` dulu.')

final_mp4 = out_dir / OUT_NAME
vis_mp4 = out_dir / f'visual-{VER}.mp4'
concat_txt = out_dir / f'_concat-{VER}.txt'
concat_txt.write_text('\n'.join(f"file '{p.name}'" for p in segs), encoding='utf-8')

subprocess.run([
    'ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0',
    '-i', str(concat_txt), '-c', 'copy', str(vis_mp4)
], check=True)

v_probe = json.loads(subprocess.check_output([
    'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'json', str(vis_mp4)
], text=True))
vis_dur = float(v_probe['format']['duration'])

subprocess.run([
    'ffmpeg', '-v', 'error', '-y', '-i', str(vis_mp4), '-i', str(audio),
    '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-t', f'{vis_dur:.4f}', '-movflags', '+faststart', str(final_mp4),
], check=True)

probe = json.loads(subprocess.check_output([
    'ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,duration',
    '-of', 'json', str(final_mp4)
], text=True))

v_st = next(s for s in probe['streams'] if s['codec_type'] == 'video')
a_st = next(s for s in probe['streams'] if s['codec_type'] == 'audio')
vd, ad = float(v_st['duration']), float(a_st['duration'])
diff_ms = abs(vd - ad) * 1000.0
subprocess.run(['ffmpeg', '-v', 'error', '-i', str(final_mp4), '-f', 'null', '-'], check=True)
sz_mb = final_mp4.stat().st_size / (1024 * 1024)

print(f'[Nevan Motion 3D Final] LULUS -> {final_mp4}')
print(f'  Resolusi {v_st["width"]}x{v_st["height"]} | FPS {v_st["r_frame_rate"]} | V={vd:.2f}s A={ad:.2f}s (selisih {diff_ms:.1f} ms) | {sz_mb:.2f} MB | decode OK')
if diff_ms > 100:
    raise SystemExit(f'GAGAL: selisih durasi A/V terlalu besar ({diff_ms:.1f} ms)!')
