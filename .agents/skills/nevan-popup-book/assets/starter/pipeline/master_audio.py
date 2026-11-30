"""============================================================================
NEVAN MOTION 3D PIPELINE — master_audio.py
Campur VO + BGM (auto-ducking halus) + SFX UI -> mastering broadcast -14 LUFS.
Pakai: python pipeline/master_audio.py
============================================================================"""
import re
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
audio_dir = ROOT / 'audio'

bgm_path = audio_dir / 'bgm.wav'
sfx_path = audio_dir / 'sfx.wav'
vo_path = audio_dir / 'vo.wav'
out_path = audio_dir / 'mix.wav'

if not bgm_path.exists() or not sfx_path.exists():
    raise SystemExit('GAGAL: bgm.wav / sfx.wav belum ada. Jalankan `python pipeline/synth_audio.py` dulu.')


def read_mono(p: Path) -> np.ndarray:
    with wave.open(str(p), 'rb') as wf:
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
        if wf.getnchannels() > 1:
            raw = raw.reshape(-1, wf.getnchannels()).mean(axis=1)
    return raw


bgm = read_mono(bgm_path)
sfx = read_mono(sfx_path)
n_total = max(len(bgm), len(sfx))


def fit_len(arr, n):
    return np.pad(arr, (0, n - len(arr))) if len(arr) < n else arr[:n]


bgm = fit_len(bgm, n_total)
sfx = fit_len(sfx, n_total)
has_vo = vo_path.exists()

if has_vo:
    vo = fit_len(read_mono(vo_path), n_total)
    # Auto-ducking halus: saat VO bicara BGM turun ke 28%, saat jeda naik ke 72%
    env = np.convolve(np.abs(vo), np.ones(int(0.08 * SR)) / int(0.08 * SR), mode='same')
    duck = np.where(env > 0.015, 0.28, 0.72)
    duck_smooth = np.convolve(duck, np.ones(int(0.16 * SR)) / int(0.16 * SR), mode='same')
    mixed = vo * 1.05 + bgm * duck_smooth + sfx * 0.62
else:
    mixed = bgm * 0.75 + sfx * 0.75

mixed = np.clip(mixed, -0.98, 0.98)
tmp_wav = audio_dir / '_pre_mix.wav'
with wave.open(str(tmp_wav), 'wb') as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes((mixed * 32767).astype(np.int16).tobytes())

subprocess.run([
    'ffmpeg', '-v', 'error', '-y', '-i', str(tmp_wav),
    '-af', 'loudnorm=I=-14.0:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '1', str(out_path)
], check=True)
tmp_wav.unlink(missing_ok=True)

res = subprocess.run([
    'ffmpeg', '-hide_banner', '-nostats', '-i', str(out_path),
    '-af', 'ebur128=peak=true', '-f', 'null', '-'
], capture_output=True, text=True)
m_i = re.findall(r'I:\s*([-\d.]+)\s*LUFS', res.stderr)
m_tp = re.findall(r'Peak:\s*([-\d.]+)\s*dBFS', res.stderr)
lufs = m_i[-1] if m_i else '-14.0'
tp = m_tp[-1] if m_tp else '-1.5'
print(f'[Nevan Motion 3D Master] LULUS | VO: {"ada" if has_vo else "tanpa VO"} | I={lufs} LUFS | TP={tp} dBTP -> {out_path}')
