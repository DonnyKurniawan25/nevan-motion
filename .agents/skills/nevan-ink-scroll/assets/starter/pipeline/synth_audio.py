"""============================================================================
NEVAN INK SCROLL PIPELINE — synth_audio.py
Sintesis BGM Bambu Suling / Shakuhachi Pentatonis + Drone Mistis + SFX Kuas
Tinta & Gong Tradisional (brush, inkdrop, gong, wind, drum) 48kHz stereo.
============================================================================"""
import json
import math
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 48000


def write_wav_stereo(path: Path, stereo: np.ndarray):
    path.parent.mkdir(parents=True, exist_ok=True)
    peak = float(np.max(np.abs(stereo))) if stereo.size else 1.0
    if peak > 0.96:
        stereo = stereo * (0.96 / peak)
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def synth_scroll_bgm(dur: float, mood: str = 'suling-mystic') -> np.ndarray:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(7719)

    # 1. Deep Atmospheric Bowed Drone (D2 + A2 + subtle D3 shimmer)
    sway = 0.72 + 0.28 * np.sin(2.0 * np.pi * 0.11 * t)
    d2 = np.sin(2.0 * np.pi * 73.42 * t) * 0.24
    a2 = np.sin(2.0 * np.pi * 110.00 * t + 0.4) * 0.16
    d3 = np.sin(2.0 * np.pi * 146.83 * t + 1.1) * 0.08 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t))
    drone = (d2 + a2 + d3) * sway

    left = drone * 0.96
    right = drone * 1.04

    # 2. Breathy Bamboo Suling / Pentatonic Pelog-Insen Phrases (D4, Eb4, G4, A4, C5, D5)
    scale = [293.66, 311.13, 392.00, 440.00, 523.25, 587.33] if mood == 'suling-mystic' else [293.66, 329.63, 392.00, 440.00, 523.25, 587.33]
    motif = [3, 2, 1, 0, 2, 4, 3, 1]
    note_step = 3.2
    n_notes = int(math.ceil(dur / note_step))

    for idx in range(n_notes):
        t0 = idx * note_step + 0.4
        i0 = int(t0 * SR)
        ndur = 2.4
        i1 = min(n, int((t0 + ndur) * SR))
        if i0 >= n:
            break
        lt = np.arange(i1 - i0, dtype=np.float64) / SR
        f0 = scale[motif[idx % len(motif)]]
        vib = 1.0 + 0.009 * np.sin(2.0 * np.pi * 4.6 * lt) * np.minimum(1.0, lt / 0.5)
        # Gentle scoop attack like real bamboo flute
        pitch = f0 * (1.0 - 0.025 * np.exp(-lt * 8.0)) * vib
        ph = 2.0 * np.pi * np.cumsum(pitch) / SR
        env = np.minimum(1.0, lt / 0.35) * np.exp(-np.maximum(0.0, lt - 0.8) * 1.55)
        flute = (0.78 * np.sin(ph) + 0.16 * np.sin(2.0 * ph) + 0.06 * np.sin(3.0 * ph)) * env * 0.16
        # Soft breath airiness
        air = rng.normal(0.0, 0.015, len(lt)) * env
        sig = flute + air
        pan = 0.35 if idx % 2 == 0 else 0.65
        left[i0:i1] += sig * (1.0 - pan) * 1.3
        right[i0:i1] += sig * pan * 1.3

        # Distant low muted bronze chime every 2nd phrase
        if idx % 2 == 0:
            gi0 = int((idx * note_step + 0.1) * SR)
            gi1 = min(n, gi0 + int(3.0 * SR))
            if gi0 < n:
                gt = np.arange(gi1 - gi0, dtype=np.float64) / SR
                gong = (np.sin(2 * np.pi * 146.83 * gt) * 0.6 + np.sin(2 * np.pi * 221.5 * gt) * 0.25) * np.exp(-gt * 1.4) * 0.12
                left[gi0:gi1] += gong
                right[gi0:gi1] += gong * 0.95

    # 3. Soft Forest Night Breeze Ambience
    wind = rng.normal(0.0, 0.018, n)
    lp = np.zeros(n, dtype=np.float64)
    for i in range(1, n):
        lp[i] = lp[i - 1] + 0.035 * (wind[i] - lp[i - 1])
    w_mod = 0.55 + 0.45 * np.sin(2.0 * np.pi * 0.16 * t)
    left += lp * w_mod
    right += lp * (1.0 - 0.3 * w_mod)

    fi = min(n, int(0.8 * SR))
    fo = min(n, int(1.0 * SR))
    left[:fi] *= np.linspace(0, 1, fi)
    right[:fi] *= np.linspace(0, 1, fi)
    left[-fo:] *= np.linspace(1, 0, fo)
    right[-fo:] *= np.linspace(1, 0, fo)

    return np.stack([left, right], axis=1) * 0.58


def make_sfx(stype: str) -> np.ndarray:
    rng = np.random.default_rng(5120)
    if stype == 'brush':
        # Crisp dry calligraphy brush swish on coarse Xuan rice paper
        d = 0.32
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        raw = rng.normal(0.0, 1.0, len(t))
        # Band-shaped texture scratch
        lp1 = np.zeros_like(raw)
        lp2 = np.zeros_like(raw)
        for i in range(1, len(raw)):
            lp1[i] = lp1[i - 1] + 0.28 * (raw[i] - lp1[i - 1])
            lp2[i] = lp2[i - 1] + 0.06 * (raw[i] - lp2[i - 1])
        tex = lp1 - lp2
        env = np.minimum(1.0, t / 0.025) * np.exp(-t * 9.5)
        sig = tex * env * 1.1
        return np.stack([sig, sig * 0.92], axis=1)

    if stype == 'inkdrop':
        # Organic wet ink droplet + subtle liquid bloom shimmer
        d = 0.48
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        f = 240.0 + 380.0 * (1.0 - np.exp(-t * 24.0))
        plop = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16.0) * 0.42
        shimmer = np.sin(2.0 * np.pi * 587.33 * t) * np.exp(-t * 6.5) * 0.14
        sig = (plop + shimmer) * np.minimum(1.0, t / 0.006)
        return np.stack([sig, sig], axis=1)

    if stype == 'gong':
        # Deep dramatic bronze gong / cinematic folklore impact
        d = 2.4
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        f1 = 73.42
        sig = (
            0.55 * np.sin(2 * np.pi * f1 * t) * np.exp(-t * 1.3)
            + 0.30 * np.sin(2 * np.pi * f1 * 1.498 * t) * np.exp(-t * 1.8)
            + 0.18 * np.sin(2 * np.pi * f1 * 2.13 * t) * np.exp(-t * 2.6)
            + 0.12 * np.sin(2 * np.pi * f1 * 3.04 * t) * np.exp(-t * 3.8)
        ) * np.minimum(1.0, t / 0.015) * 0.65
        return np.stack([sig, sig * 0.96], axis=1)

    if stype == 'drum':
        # Deep muted traditional drum thump
        d = 0.55
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        f = 115.0 * np.exp(-t * 14.0) + 52.0
        sig = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5) * np.minimum(1.0, t / 0.006) * 0.70
        return np.stack([sig, sig], axis=1)

    # Default: eerie forest wind swoosh
    d = 0.70
    t = np.arange(int(d * SR), dtype=np.float64) / SR
    noise = rng.normal(0.0, 1.0, len(t))
    lp = np.zeros_like(noise)
    for i in range(1, len(noise)):
        lp[i] = lp[i - 1] + 0.05 * (noise[i] - lp[i - 1])
    env = np.sin(np.pi * (t / d)) ** 1.4
    sig = lp * env * 0.65
    return np.stack([sig, sig], axis=1)


def main():
    cues_path = ROOT / 'audio' / 'cues.json'
    if not cues_path.exists():
        raise SystemExit('GAGAL: audio/cues.json tidak ditemukan. Jalankan node pipeline/audit.cjs dulu.')
    meta = json.loads(cues_path.read_text(encoding='utf-8'))
    dur = float(meta.get('duration', 30.0))
    mood = meta.get('bgmMood', 'suling-mystic')
    cues = meta.get('cues', [])

    bgm = synth_scroll_bgm(dur, mood=mood)
    bgm_path = ROOT / 'audio' / 'bgm.wav'
    write_wav_stereo(bgm_path, bgm)

    n = int(round(dur * SR))
    sfx_mix = np.zeros((n, 2), dtype=np.float64)
    cache = {}
    for c in cues:
        st = c.get('type', 'brush')
        vol = float(c.get('vol', 0.45))
        t0 = max(0.0, float(c.get('t', 0.0)))
        if st not in cache:
            cache[st] = make_sfx(st)
        clip = cache[st]
        i0 = int(round(t0 * SR))
        i1 = min(n, i0 + len(clip))
        if i1 > i0:
            sfx_mix[i0:i1] += clip[: i1 - i0] * vol

    sfx_path = ROOT / 'audio' / 'sfx.wav'
    write_wav_stereo(sfx_path, sfx_mix)
    print(f'[Nevan Ink Scroll Audio] BGM ({mood}) -> {bgm_path} | SFX ({len(cues)} cues) -> {sfx_path}')


if __name__ == '__main__':
    main()
