"""============================================================================
NEVAN PIXEL STORY PIPELINE — synth_audio.py
Sintesis BGM Cozy Lo-Fi Electric Piano / Retro Chiptune + SFX Digital/8-Bit
(notif, pop, tick, zap, stress, whoosh, poweroff) deterministik 48kHz stereo.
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


def synth_lofi_bgm(dur: float, mood: str = 'lofi-night') -> np.ndarray:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    # Cozy melancholic lo-fi chord progression (Hz): Am9 -> Fmaj7 -> Dm9 -> Em7
    if mood == 'lofi-lab':
        chords = [
            [220.0, 261.63, 329.63, 392.0],   # Am7
            [196.0, 246.94, 293.66, 392.0],   # G6
            [174.61, 220.0, 261.63, 329.63],  # Fmaj7
            [164.81, 246.94, 293.66, 329.63], # Em7
        ]
    else:
        chords = [
            [220.0, 261.63, 329.63, 493.88],  # Am9
            [174.61, 220.0, 261.63, 329.63],  # Fmaj7
            [146.83, 220.0, 261.63, 329.63],  # Dm9
            [164.81, 196.0, 246.94, 293.66],  # Em7
        ]

    bar_dur = 2.667  # ~90 BPM cozy lo-fi pulse
    n_bars = int(math.ceil(dur / bar_dur)) + 1

    # 1. Warm Rhodes / Soft Triangle-Sine Pad Chords with slight tape wobble
    wobble = 1.0 + 0.0018 * np.sin(2.0 * np.pi * 0.45 * t)
    for b in range(n_bars):
        t0 = b * bar_dur
        i0 = int(t0 * SR)
        i1 = min(n, int((t0 + bar_dur + 0.35) * SR))
        if i0 >= n:
            break
        lt = np.arange(i1 - i0, dtype=np.float64) / SR
        env = np.minimum(1.0, lt / 0.06) * np.exp(-lt * 0.85)
        chord = chords[b % len(chords)]
        sig_l = np.zeros_like(lt)
        sig_r = np.zeros_like(lt)
        for idx, f in enumerate(chord):
            ph = 2.0 * np.pi * f * lt * wobble[i0:i1]
            # Warm electric piano tone (fundamental + gentle 2nd & 3rd)
            tone = 0.72 * np.sin(ph) + 0.20 * np.sin(2.0 * ph) * np.exp(-lt * 2.5) + 0.08 * np.sin(3.0 * ph) * np.exp(-lt * 4.0)
            pan = 0.38 + 0.24 * (idx / max(1, len(chord) - 1))
            sig_l += tone * (1.0 - pan) * 0.24
            sig_r += tone * pan * 0.24
        left[i0:i1] += sig_l * env
        right[i0:i1] += sig_r * env

        # 2. Gentle 8-bit Music-Box Arpeggio Plucks (2 notes per bar)
        for step in (0.0, 0.667, 1.333, 2.0):
            ps = int((t0 + step) * SR)
            pe = min(n, ps + int(0.45 * SR))
            if ps >= n:
                break
            pt = np.arange(pe - ps, dtype=np.float64) / SR
            note_f = chord[int(step * 1.5 + b) % len(chord)] * 2.0
            # Soft triangle-like retro pluck
            p_env = np.minimum(1.0, pt / 0.008) * np.exp(-pt * 7.5)
            pluck = (0.8 * np.sin(2 * np.pi * note_f * pt) + 0.2 * np.sin(6 * np.pi * note_f * pt)) * p_env * 0.11
            if int(step * 2) % 2 == 0:
                left[ps:pe] += pluck * 0.85
                right[ps:pe] += pluck * 0.55
            else:
                left[ps:pe] += pluck * 0.55
                right[ps:pe] += pluck * 0.85

        # 3. Ultra-Soft Muted Lo-Fi Kick & Brush Tick
        for beat_off in (0.0, 1.333):
            ks = int((t0 + beat_off) * SR)
            ke = min(n, ks + int(0.16 * SR))
            if ks >= n:
                break
            kt = np.arange(ke - ks, dtype=np.float64) / SR
            kf = 95.0 * np.exp(-kt * 26.0) + 46.0
            kick = np.sin(2.0 * np.pi * np.cumsum(kf) / SR) * np.exp(-kt * 16.0) * 0.18
            left[ks:ke] += kick
            right[ks:ke] += kick

    # 4. Warm Vinyl Crackle Bed (subtle lo-fi nostalgia)
    rng = np.random.default_rng(4201)
    hiss = rng.normal(0.0, 0.0045, n)
    # Soft 1-pole lowpass for warm vinyl bed
    lp = np.zeros(n, dtype=np.float64)
    a = 0.08
    for i in range(1, n):
        lp[i] = lp[i - 1] + a * (hiss[i] - lp[i - 1])
    left += lp
    right += lp

    # Clean fade in/out
    fi = min(n, int(0.6 * SR))
    fo = min(n, int(0.9 * SR))
    left[:fi] *= np.linspace(0, 1, fi)
    right[:fi] *= np.linspace(0, 1, fi)
    left[-fo:] *= np.linspace(1, 0, fo)
    right[-fo:] *= np.linspace(1, 0, fo)

    return np.stack([left, right], axis=1) * 0.55


def make_sfx(stype: str) -> np.ndarray:
    rng = np.random.default_rng(1337)
    if stype == 'notif':
        # Crisp modern two-tone chat notification chime ("ting-tong!")
        d = 0.42
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        s1 = np.sin(2 * np.pi * 1046.5 * t) * np.exp(-t * 14.0) * np.minimum(1.0, t / 0.005)
        t2 = np.maximum(0.0, t - 0.095)
        mask2 = (t >= 0.095).astype(np.float64)
        s2 = mask2 * (np.sin(2 * np.pi * 1318.5 * t2) + 0.25 * np.sin(2 * np.pi * 2637.0 * t2)) * np.exp(-t2 * 10.5) * np.minimum(1.0, t2 / 0.005)
        sig = (s1 * 0.65 + s2 * 0.85) * 0.55
        return np.stack([sig, sig], axis=1)

    if stype == 'pop':
        # Soft UI bubble pop
        d = 0.14
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        f = 340.0 + 520.0 * np.exp(-t * 28.0)
        sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24.0) * np.minimum(1.0, t / 0.004) * 0.55
        return np.stack([sig, sig], axis=1)

    if stype == 'tick':
        # Retro 8-bit counter tick burst (4 soft ascending ticks)
        d = 0.55
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        sig = np.zeros_like(t)
        for k, freq in enumerate([660, 740, 830, 988]):
            off = k * 0.11
            lt = np.maximum(0.0, t - off)
            m = (t >= off).astype(np.float64)
            sig += m * np.sin(2 * np.pi * freq * lt) * np.exp(-lt * 40.0) * 0.28
        return np.stack([sig, sig], axis=1)

    if stype == 'zap':
        # Stylized 8-bit electric spark buzz (gentle, not harsh)
        d = 0.34
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        sq = np.sign(np.sin(2 * np.pi * (180.0 + 90.0 * np.sin(2 * np.pi * 32.0 * t)) * t))
        noise = rng.normal(0.0, 0.3, len(t))
        env = np.minimum(1.0, t / 0.01) * np.exp(-t * 10.0)
        sig = (sq * 0.32 + noise * 0.25) * env * 0.45
        return np.stack([sig, sig], axis=1)

    if stype == 'stress':
        # Subtle anxious double-heartbeat + low pulse
        d = 0.72
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        b1 = np.sin(2 * np.pi * 62.0 * t) * np.exp(-t * 14.0)
        t2 = np.maximum(0.0, t - 0.24)
        b2 = (t >= 0.24) * np.sin(2 * np.pi * 56.0 * t2) * np.exp(-t2 * 12.0)
        sig = (b1 + b2 * 0.8) * 0.55
        return np.stack([sig, sig], axis=1)

    if stype == 'poweroff':
        # Phone screen-off gentle click + descending soft chime
        d = 0.45
        t = np.arange(int(d * SR), dtype=np.float64) / SR
        f = 540.0 * np.exp(-t * 4.5) + 120.0
        click = rng.normal(0.0, 0.4, len(t)) * np.exp(-t * 120.0)
        tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8.5)
        sig = (click * 0.45 + tone * 0.42) * 0.52
        return np.stack([sig, sig], axis=1)

    # Default: soft whoosh
    d = 0.24
    t = np.arange(int(d * SR), dtype=np.float64) / SR
    noise = rng.normal(0.0, 1.0, len(t))
    lp = np.zeros_like(noise)
    for i in range(1, len(noise)):
        lp[i] = lp[i - 1] + 0.09 * (noise[i] - lp[i - 1])
    env = np.sin(np.pi * (t / d)) ** 1.5
    sig = lp * env * 0.45
    return np.stack([sig, sig], axis=1)


def main():
    cues_path = ROOT / 'audio' / 'cues.json'
    if not cues_path.exists():
        raise SystemExit('GAGAL: audio/cues.json tidak ditemukan. Jalankan node pipeline/audit.cjs dulu.')
    meta = json.loads(cues_path.read_text(encoding='utf-8'))
    dur = float(meta.get('duration', 18.0))
    mood = meta.get('bgmMood', 'lofi-night')
    cues = meta.get('cues', [])

    bgm = synth_lofi_bgm(dur, mood=mood)
    bgm_path = ROOT / 'audio' / 'bgm.wav'
    write_wav_stereo(bgm_path, bgm)

    n = int(round(dur * SR))
    sfx_mix = np.zeros((n, 2), dtype=np.float64)
    cache = {}
    for c in cues:
        st = c.get('type', 'pop')
        vol = float(c.get('vol', 0.4))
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
    print(f'[Nevan Pixel Story Audio] BGM ({mood}) -> {bgm_path} | SFX ({len(cues)} cues) -> {sfx_path}')


if __name__ == '__main__':
    main()
