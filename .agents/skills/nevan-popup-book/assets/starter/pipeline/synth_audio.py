"""============================================================================
NEVAN POP-UP BOOK 3D PIPELINE — synth_audio.py
Sintesis audio prosedural khas Buku Pop-Up & Dokumenter Sinematik (48kHz mono):
  - BGM: Emosional dokumenter (piano hangat + cello drone lembut + tekstur tenang)
  - SFX fisik kertas & atmosfer:
      pageFlip   : sapuan balik halaman kertas 3D + snap tipis karton
      paperFold  : gesekan halus kertas melipat
      paperPop   : bunyi karton berdiri tegak empuk
      stamp      : ketukan kayu/segel lilin untuk kartu dekrit/info
      lanternOff : hembusan api padam + sub-drop dramatis
      thunder    : gemuruh guntur jauh lembut saat adegan hujan
      whoosh     : angin sinematik lembut
============================================================================"""
import json
import math
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 48000


def write_wav_mono(path: Path, samples: np.ndarray):
    s = np.clip(samples, -1.0, 1.0)
    pcm = (s * 32767.0).astype('<i2')
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def lowpass(x: np.ndarray, alpha: float) -> np.ndarray:
    out = np.empty_like(x)
    prev = 0.0
    for i in range(len(x)):
        prev = prev + alpha * (x[i] - prev)
        out[i] = prev
    return out


def make_sfx(name: str, pitch: float = 1.0) -> np.ndarray:
    rng = np.random.default_rng(abs(hash((name, round(pitch, 2)))) % (2**32))

    if name == 'pageFlip':
        # Sapuan realistis kertas tebal membalik 180° (~0.52s)
        dur = 0.54
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        noise = rng.normal(0, 1.0, len(t))
        lp_hi = lowpass(noise, 0.24)
        lp_lo = lowpass(noise, 0.05)
        band = lp_hi - lp_lo
        env = np.sin(np.pi * (t / dur)) ** 1.6 * np.exp(-1.1 * t)
        # Snap kertas halus di akhir balik halaman
        snap_t = np.clip(t - 0.36, 0, 1)
        snap = np.sin(2 * np.pi * (145 * pitch) * snap_t) * np.exp(-34 * snap_t) * (t >= 0.36)
        return (band * env * 1.15 + snap * 0.28).astype(np.float32)

    if name == 'paperFold':
        dur = 0.28
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        noise = rng.normal(0, 1.0, len(t))
        band = lowpass(noise, 0.18) - lowpass(noise, 0.04)
        env = np.sin(np.pi * (t / dur)) ** 1.4
        return (band * env * 0.78).astype(np.float32)

    if name == 'paperPop':
        dur = 0.14
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        noise = lowpass(rng.normal(0, 1.0, len(t)), 0.26) * np.exp(-32 * t)
        thump = np.sin(2 * np.pi * (180 * pitch * np.exp(-6 * t)) * t) * np.exp(-26 * t)
        return (noise * 0.55 + thump * 0.38).astype(np.float32)

    if name == 'stamp':
        dur = 0.26
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        low = np.sin(2 * np.pi * (95 * pitch * np.exp(-8 * t)) * t) * np.exp(-16 * t)
        click = lowpass(rng.normal(0, 1.0, len(t)), 0.32) * np.exp(-42 * t)
        return (low * 0.65 + click * 0.35).astype(np.float32)

    if name == 'lanternOff':
        # Hembusan lentera padam + sub-bass dramatis ("Melainkan gelap")
        dur = 0.72
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        puff = lowpass(rng.normal(0, 1.0, len(t)), 0.12) * np.exp(-7.5 * t)
        sub = np.sin(2 * np.pi * (78 * np.exp(-1.5 * t)) * t) * np.exp(-4.2 * t)
        return (puff * 0.55 + sub * 0.52).astype(np.float32)

    if name == 'thunder':
        dur = 1.65
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        rumble = lowpass(lowpass(rng.normal(0, 1.0, len(t)), 0.018), 0.018)
        env = (1 - np.exp(-6 * t)) * np.exp(-1.6 * t)
        return (rumble * env * 2.4).astype(np.float32)

    # Default whoosh lembut
    dur = 0.34
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    band = lowpass(rng.normal(0, 1.0, len(t)), 0.14)
    return (band * np.sin(np.pi * (t / dur)) ** 1.5 * 0.7).astype(np.float32)


def make_documentary_bgm(duration: float, mood: str = 'cinematic') -> np.ndarray:
    n = int(SR * duration)
    out = np.zeros(n, dtype=np.float32)
    t_all = np.arange(n, dtype=np.float32) / SR

    # Progresi akor dokumenter emosional (Dm - Bb - F - C atau Am - F - C - G)
    if mood == 'warm':
        chords = [
            (220.00, [220.00, 261.63, 329.63, 440.00]), # Am
            (174.61, [174.61, 220.00, 261.63, 349.23]), # F
            (130.81, [196.00, 261.63, 329.63, 392.00]), # C
            (196.00, [196.00, 246.94, 293.66, 392.00]), # G
        ]
        bpm = 84.0
    else:
        chords = [
            (146.83, [293.66, 349.23, 440.00, 587.33]), # Dm
            (116.54, [233.08, 293.66, 349.23, 466.16]), # Bb
            (174.61, [261.63, 349.23, 440.00, 523.25]), # F
            (130.81, [261.63, 329.63, 392.00, 523.25]), # C
        ]
        bpm = 78.0

    beat = 60.0 / bpm
    bar = beat * 4.0
    total_bars = int(math.ceil(duration / bar))

    for b in range(total_bars):
        bass_f, notes = chords[b % len(chords)]
        bar_t0 = b * bar

        # 1. Cello / strings pad super hangat sepanjang 1 bar
        i0 = int(bar_t0 * SR)
        i1 = min(n, int((bar_t0 + bar + 0.15) * SR))
        if i1 > i0:
            lt = np.arange(i1 - i0, dtype=np.float32) / SR
            env = np.minimum(1.0, lt / 0.55) * np.minimum(1.0, np.maximum(0.0, (bar - lt) / 0.55))
            pad = (
                0.38 * np.sin(2 * np.pi * bass_f * lt)
                + 0.16 * np.sin(2 * np.pi * (bass_f * 2.0) * lt)
                + 0.14 * np.sin(2 * np.pi * notes[0] * lt)
                + 0.10 * np.sin(2 * np.pi * notes[1] * lt)
            )
            out[i0:i1] += (pad * env * 0.22).astype(np.float32)

        # 2. Arpeggio piano akustik lembut tiap setengah ketukan
        for step in range(8):
            nt0 = bar_t0 + step * (beat * 0.5)
            if nt0 >= duration:
                break
            freq = notes[step % len(notes)]
            ndur = min(1.35, duration - nt0)
            s0 = int(nt0 * SR)
            s1 = min(n, s0 + int(ndur * SR))
            if s1 > s0:
                lt = np.arange(s1 - s0, dtype=np.float32) / SR
                atk = np.minimum(1.0, lt / 0.014)
                dec = np.exp(-2.8 * lt)
                piano = (
                    0.70 * np.sin(2 * np.pi * freq * lt)
                    + 0.20 * np.sin(2 * np.pi * freq * 2.0 * lt) * np.exp(-3.5 * lt)
                    + 0.08 * np.sin(2 * np.pi * freq * 3.0 * lt) * np.exp(-5.0 * lt)
                )
                vel = 0.13 if step % 2 == 0 else 0.085
                out[s0:s1] += (piano * atk * dec * vel).astype(np.float32)

    # Fade in/out lembut
    fi = min(n, int(SR * 0.8))
    fo = min(n, int(SR * 1.2))
    out[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    out[n - fo:] *= np.linspace(1, 0, fo, dtype=np.float32)

    peak = float(np.max(np.abs(out))) or 1.0
    return (out / peak * 0.58).astype(np.float32)


def main():
    cues_path = ROOT / 'audio' / 'cues.json'
    if not cues_path.exists():
        raise SystemExit('GAGAL: audio/cues.json belum ada. Jalankan `node pipeline/audit.cjs` dulu.')

    data = json.loads(cues_path.read_text(encoding='utf-8'))
    dur = float(data.get('duration', 10.0))
    mood = str(data.get('bgmMood', 'cinematic'))
    cues = data.get('cues', [])

    bgm = make_documentary_bgm(dur, mood)
    write_wav_mono(ROOT / 'audio' / 'bgm.wav', bgm)

    sfx_buf = np.zeros(int(SR * dur), dtype=np.float32)
    for c in cues:
        t0 = float(c.get('t', 0.0))
        name = str(c.get('name', 'paperPop'))
        gain = float(c.get('gain', 0.65))
        pitch = float(c.get('pitch', 1.0))
        clip = make_sfx(name, pitch) * gain
        i0 = int(t0 * SR)
        if i0 >= len(sfx_buf) or i0 < 0:
            continue
        i1 = min(len(sfx_buf), i0 + len(clip))
        sfx_buf[i0:i1] += clip[: i1 - i0]

    peak = float(np.max(np.abs(sfx_buf)))
    if peak > 0.92:
        sfx_buf = sfx_buf / peak * 0.92
    write_wav_mono(ROOT / 'audio' / 'sfx.wav', sfx_buf)
    print(f'[Nevan Pop-Up Book Synth] LULUS ({dur:.2f}s, {len(cues)} SFX) -> bgm.wav & sfx.wav')


if __name__ == '__main__':
    main()
