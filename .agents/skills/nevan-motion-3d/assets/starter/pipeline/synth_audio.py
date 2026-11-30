"""============================================================================
NEVAN MOTION 3D PIPELINE — synth_audio.py
Sintesis 100% bebas hak cipta:
  - Musik latar modern chill-pop/tech explainer (Rhodes chords + groove + pluck)
  - 8 SFX UI taktil (pop, click, whoosh, ding, chime, drop, tick, sparkle)
Pakai: python pipeline/synth_audio.py
============================================================================"""
import json
import wave
from pathlib import Path
import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent

cues_file = ROOT / 'audio' / 'cues.json'
if not cues_file.exists():
    raise SystemExit(f'GAGAL: {cues_file} belum ada. Jalankan `node pipeline/audit.cjs` dulu.')

meta = json.loads(cues_file.read_text(encoding='utf-8'))
DUR = float(meta.get('duration', 10.0))
CUES = meta.get('cues', [])
BGM_VOL = float(meta.get('bgmVolume', 0.20))


def env_ad(n, a=0.006, d=0.14):
    t = np.arange(n) / SR
    return np.minimum(1.0, t / max(1e-4, a)) * np.exp(-t / max(1e-4, d))


def sfx_pop():
    n = int(0.13 * SR)
    f = np.linspace(300, 680, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.003, 0.038) * 0.56


def sfx_click():
    n = int(0.055 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1750 * t) + 0.45 * np.sin(2 * np.pi * 3400 * t)) * env_ad(n, 0.001, 0.012) * 0.52


def sfx_whoosh():
    n = int(0.28 * SR)
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, n)
    win = np.sin(np.linspace(0, np.pi, n)) ** 2
    smooth = np.convolve(noise, np.ones(22) / 22, mode='same')
    return smooth * win * 0.44


def sfx_ding():
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 880 * t) * 0.65 + np.sin(2 * np.pi * 1318.5 * t) * 0.35) * env_ad(n, 0.003, 0.095) * 0.46


def sfx_chime():
    n = int(0.46 * SR)
    t = np.arange(n) / SR
    c1 = np.sin(2 * np.pi * 523.25 * t) * env_ad(n, 0.004, 0.14)
    c2 = np.sin(2 * np.pi * 659.25 * np.maximum(0, t - 0.055)) * env_ad(n, 0.008, 0.16)
    c3 = np.sin(2 * np.pi * 783.99 * np.maximum(0, t - 0.11)) * env_ad(n, 0.012, 0.19)
    c4 = np.sin(2 * np.pi * 1046.5 * np.maximum(0, t - 0.16)) * env_ad(n, 0.014, 0.22)
    return (c1 + c2 + c3 + c4) * 0.28


def sfx_drop():
    n = int(0.18 * SR)
    f = np.linspace(460, 175, n)
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.003, 0.055)
    pop = np.sin(2 * np.pi * 640 * np.arange(n) / SR) * env_ad(n, 0.002, 0.025) * 0.35
    return (thump + pop) * 0.56


def sfx_tick():
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 1240 * t) * env_ad(n, 0.001, 0.012) * 0.42


def sfx_sparkle():
    n = int(0.52 * SR)
    t = np.arange(n) / SR
    freqs = [783.99, 987.77, 1174.66, 1567.98]
    out = np.zeros(n)
    for i, fr in enumerate(freqs):
        dt = np.maximum(0, t - i * 0.045)
        out += np.sin(2 * np.pi * fr * dt) * np.exp(-dt / 0.14) * (t >= i * 0.045)
    return out * 0.24


BANK = {
    'pop': sfx_pop,
    'click': sfx_click,
    'whoosh': sfx_whoosh,
    'ding': sfx_ding,
    'chime': sfx_chime,
    'drop': sfx_drop,
    'tick': sfx_tick,
    'sparkle': sfx_sparkle,
}

total_samples = int(np.ceil(DUR * SR))
bgm = np.zeros(total_samples, dtype=np.float64)
sfx_track = np.zeros(total_samples, dtype=np.float64)

# ===== BGM UPBEAT CHILL-POP TECH (112 BPM) =====
bpm = 112.0
beat_s = 60.0 / bpm
# Progresi akor modern: Fmaj7 -> G6 -> Em7 -> Am7
chords = [
    [174.61, 220.00, 261.63, 329.63],
    [196.00, 246.94, 293.66, 329.63],
    [164.81, 196.00, 246.94, 293.66],
    [220.00, 261.63, 329.63, 392.00],
]
arp_notes = [523.25, 659.25, 587.33, 493.88, 523.25, 659.25, 783.99, 659.25]

# Pad Rhodes lembut tiap 4 ketuk
bar_s = beat_s * 4
bar_idx = 0
t_cur = 0.0
while t_cur < DUR:
    chord = chords[bar_idx % len(chords)]
    n = int(min(bar_s * SR, total_samples - int(t_cur * SR)))
    if n <= 0:
        break
    tt = np.arange(n) / SR
    env = np.minimum(1.0, tt / 0.03) * np.exp(-tt / 1.35)
    pad = np.zeros(n)
    for f in chord:
        pad += (np.sin(2 * np.pi * f * tt) + 0.18 * np.sin(2 * np.pi * f * 2 * tt)) * 0.16
    i0 = int(t_cur * SR)
    bgm[i0:i0 + n] += pad * env
    t_cur += bar_s
    bar_idx += 1

# Soft kick + warm bass + marimba pluck tiap setengah ketuk
step_s = beat_s * 0.5
step_idx = 0
rng = np.random.default_rng(2026)
t_cur = 0.0
while t_cur < DUR:
    i0 = int(t_cur * SR)
    # Soft kick pada ketuk 1 & 3 (step 0, 4)
    if step_idx % 4 == 0:
        kn = int(min(0.14 * SR, total_samples - i0))
        if kn > 0:
            kf = np.linspace(115, 46, kn)
            kick = np.sin(2 * np.pi * np.cumsum(kf) / SR) * env_ad(kn, 0.003, 0.055) * 0.28
            bgm[i0:i0 + kn] += kick
    # Soft shaker/hat pada off-beat
    if step_idx % 2 == 1:
        hn = int(min(0.035 * SR, total_samples - i0))
        if hn > 0:
            hat = rng.normal(0, 1, hn) * env_ad(hn, 0.001, 0.01) * 0.045
            bgm[i0:i0 + hn] += hat
    # Pluck melodi ringan pada pola sinkopasi
    if step_idx % 2 == 0 or step_idx % 8 == 3:
        pn = int(min(0.24 * SR, total_samples - i0))
        if pn > 0:
            pf = arp_notes[step_idx % len(arp_notes)]
            pt = np.arange(pn) / SR
            pluck = (np.sin(2 * np.pi * pf * pt) + 0.22 * np.sin(2 * np.pi * pf * 2 * pt)) * env_ad(pn, 0.004, 0.07) * 0.11
            bgm[i0:i0 + pn] += pluck
    t_cur += step_s
    step_idx += 1

# Fade in/out BGM halus
fade_n = min(int(0.4 * SR), total_samples // 4)
if fade_n > 0:
    bgm[:fade_n] *= np.linspace(0, 1, fade_n)
    bgm[-fade_n:] *= np.linspace(1, 0, fade_n)

# ===== TEMPEL SELURUH CUE SFX =====
for c in CUES:
    fn = BANK.get(c.get('name', 'pop'), sfx_pop)
    wav = fn() * float(c.get('gain', 0.72))
    pitch = float(c.get('pitch', 1.0))
    if abs(pitch - 1.0) > 0.02:
        idx_p = np.linspace(0, len(wav) - 1, max(16, int(len(wav) / pitch)))
        wav = np.interp(idx_p, np.arange(len(wav)), wav)
    i0 = max(0, int(float(c.get('t', 0)) * SR))
    n = min(len(wav), total_samples - i0)
    if n > 0:
        sfx_track[i0:i0 + n] += wav[:n]

# Simpan terpisah BGM & SFX supaya master_audio bisa ducking BGM saja tanpa meredam SFX!
out_dir = ROOT / 'audio'
out_dir.mkdir(parents=True, exist_ok=True)


def write_wav(path: Path, data: np.ndarray):
    clipped = np.clip(data, -0.96, 0.96)
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((clipped * 32767).astype(np.int16).tobytes())


write_wav(out_dir / 'bgm.wav', bgm * (BGM_VOL / 0.20) * 0.55)
write_wav(out_dir / 'sfx.wav', sfx_track * 0.85)
print(f'[Nevan Motion 3D Synth] LULUS ({DUR:.2f}s, {len(CUES)} SFX) -> bgm.wav & sfx.wav')
