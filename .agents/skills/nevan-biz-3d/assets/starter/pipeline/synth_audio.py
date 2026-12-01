"""============================================================================
NEVAN BIZ 3D PIPELINE — synth_audio.py
Sintesis BGM Upbeat Friendly Marimba + Pizzicato Bass Explainer + SFX Taktil
3D Toy (pop, slice, chime, notif, whoosh, click) 48kHz stereo.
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


def synth_biz_bgm(dur: float) -> np.ndarray:
    n = int(round(dur * SR))
    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    # Friendly bright major-pentatonic / pop-corporate progression: C -> G -> Am -> F
    chords = [
        [261.63, 329.63, 392.00, 523.25],  # C
        [196.00, 293.66, 392.00, 493.88],  # G
        [220.00, 261.63, 329.63, 440.00],  # Am
        [174.61, 261.63, 349.23, 440.00],  # F
    ]
    basses = [130.81, 98.00, 110.00, 87.31]
    step = 0.2727  # ~110 BPM eighth-notes
    n_steps = int(math.ceil(dur / step))
    rng = np.random.default_rng(2026)

    for s in range(n_steps):
        t0 = s * step
        bar = (s // 8) % len(chords)
        beat_in_bar = s % 8
        chord = chords[bar]

        # 1. Warm Wooden Marimba Plucks (syncopated friendly groove)
        if beat_in_bar in (0, 2, 3, 5, 6):
            i0 = int(t0 * SR)
            i1 = min(n, i0 + int(0.38 * SR))
            if i0 < n:
                lt = np.arange(i1 - i0, dtype=np.float64) / SR
                f = chord[(beat_in_bar + bar) % len(chord)]
                env = np.minimum(1.0, lt / 0.005) * np.exp(-lt * 10.5)
                marimba = (0.78 * np.sin(2 * np.pi * f * lt) + 0.16 * np.sin(8 * np.pi * f * lt) * np.exp(-lt * 25.0)) * env * 0.24
                pan = 0.35 if beat_in_bar % 2 == 0 else 0.65
                left[i0:i1] += marimba * (1.0 - pan) * 1.4
                right[i0:i1] += marimba * pan * 1.4

        # 2. Warm Plucked Upright Bass on downbeats (0, 4)
        if beat_in_bar in (0, 4):
            i0 = int(t0 * SR)
            i1 = min(n, i0 + int(0.55 * SR))
            if i0 < n:
                lt = np.arange(i1 - i0, dtype=np.float64) / SR
                bf = basses[bar] * (1.0 if beat_in_bar == 0 else 1.5)
                env = np.minimum(1.0, lt / 0.01) * np.exp(-lt * 6.2)
                bass = (0.85 * np.sin(2 * np.pi * bf * lt) + 0.15 * np.sin(4 * np.pi * bf * lt)) * env * 0.26
                left[i0:i1] += bass
                right[i0:i1] += bass

        # 3. Crisp Light Shaker on off-beats
        if beat_in_bar % 2 == 1:
            i0 = int(t0 * SR)
            i1 = min(n, i0 + int(0.06 * SR))
            if i0 < n:
                lt = np.arange(i1 - i0, dtype=np.float64) / SR
                sh = rng.normal(0.0, 0.055, len(lt)) * np.exp(-lt * 55.0)
                left[i0:i1] += sh * 0.8
                right[i0:i1] += sh * 1.1

    fi = min(n, int(0.45 * SR))
    fo = min(n, int(0.80 * SR))
    left[:fi] *= np.linspace(0, 1, fi)
    right[:fi] *= np.linspace(0, 1, fi)
    left[-fo:] *= np.linspace(1, 0, fo)
    right[-fo:] *= np.linspace(1, 0, fo)

    return np.stack([left, right], axis=1) * 0.52


def make_sfx(stype: str) -> np.ndarray:
    rng = np.random.default_rng(6060)
    if stype == 'slice':
        # Crisp tactile knife slice + wooden block chop!
        d = 0.22
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        swish = rng.normal(0.0, 0.8, len(t)) * np.exp(-t * 28.0)
        thock = np.sin(2 * np.pi * (240.0 * np.exp(-t * 22.0) + 90.0) * t) * np.exp(-t * 32.0) * 0.65
        sig = (swish * 0.35 + thock) * np.minimum(1.0, t / 0.003) * 0.62
        return np.stack([sig, sig], axis=1)

    if stype == 'chime':
        # Bright pleasant cash/level-up triad chime (C6 - E6 - G6)
        d = 0.65
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        sig = np.zeros_like(t)
        for k, f in enumerate([1046.5, 1318.5, 1568.0]):
            off = k * 0.065
            lt = np.maximum(0.0, t - off)
            m = (t >= off).astype(np.float64)
            sig += m * np.sin(2 * np.pi * f * lt) * np.exp(-lt * 6.5) * np.minimum(1.0, lt / 0.005) * 0.32
        return np.stack([sig, sig * 0.96], axis=1)

    if stype == 'notif':
        # Clean modern app pop-chime
        d = 0.32
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        s1 = np.sin(2 * np.pi * 880.0 * t) * np.exp(-t * 16.0)
        t2 = np.maximum(0.0, t - 0.08)
        s2 = (t >= 0.08) * np.sin(2 * np.pi * 1174.7 * t2) * np.exp(-t2 * 12.0)
        sig = (s1 * 0.5 + s2 * 0.75) * 0.48
        return np.stack([sig, sig], axis=1)

    if stype == 'whoosh':
        d = 0.24
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        noise = rng.normal(0.0, 1.0, len(t))
        lp = np.zeros_like(noise)
        for i in range(1, len(noise)):
            lp[i] = lp[i - 1] + 0.09 * (noise[i] - lp[i - 1])
        sig = lp * (np.sin(np.pi * (t / d)) ** 1.5) * 0.45
        return np.stack([sig, sig], axis=1)

    # Default: bouncy toy wood pop
    d = 0.14
    t = np.arange(int(d * SR), dtype=np.float64) / SR
    f = 360.0 + 420.0 * np.exp(-t * 28.0)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24.0) * np.minimum(1.0, t / 0.003) * 0.52
    return np.stack([sig, sig], axis=1)


def main():
    cues_path = ROOT / 'audio' / 'cues.json'
    if not cues_path.exists():
        raise SystemExit('GAGAL: audio/cues.json tidak ditemukan. Jalankan node pipeline/audit.cjs dulu.')
    meta = json.loads(cues_path.read_text(encoding='utf-8'))
    dur = float(meta.get('duration', 30.0))
    cues = meta.get('cues', [])

    bgm = synth_biz_bgm(dur)
    bgm_path = ROOT / 'audio' / 'bgm.wav'
    write_wav_stereo(bgm_path, bgm)

    n = int(round(dur * SR))
    sfx_mix = np.zeros((n, 2), dtype=np.float64)
    cache = {}
    for c in cues:
        st = c.get('type', 'pop')
        vol = float(c.get('vol', 0.40))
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
    print(f'[Nevan Biz 3D Audio] BGM -> {bgm_path} | SFX ({len(cues)} cues) -> {sfx_path}')


if __name__ == '__main__':
    main()
