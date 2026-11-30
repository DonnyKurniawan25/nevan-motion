"""============================================================================
NEVAN NOIR STORY 2.5D PIPELINE — synth_audio.py
Sintesis audio prosedural khas Dark Folklore / Misteri Nusantara (48kHz mono):
  - BGM: Drone bass gelap atmosferik + dentingan lonceng minor/pelog lembut
    + desau angin malam halus
  - SFX Prosedural Misteri:
      boom      : dentuman sub-bass sinematik saat adegan/sosok muncul
      whisper   : hembusan kabut mistis halus saat transisi
      chime     : denting lonceng metalik lirih bernuansa mistis
      heartbeat : detak jantung tegang 2 ketukan
      flicker   : desir kedipan api lampu minyak
      creak     : derit lantai/pintu kayu samar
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

    if name == 'boom':
        dur = 1.15
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        freq = 68.0 * pitch * np.exp(-1.4 * t) + 28.0
        phase = 2 * np.pi * np.cumsum(freq) / SR
        sub = np.sin(phase) * np.exp(-2.8 * t)
        grit = lowpass(rng.normal(0, 1.0, len(t)), 0.04) * np.exp(-5.0 * t)
        return (sub * 0.78 + grit * 0.45).astype(np.float32)

    if name == 'whisper':
        dur = 0.65
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        n = rng.normal(0, 1.0, len(t))
        band = lowpass(n, 0.14) - lowpass(n, 0.03)
        env = np.sin(np.pi * (t / dur)) ** 1.8
        return (band * env * 1.15).astype(np.float32)

    if name == 'chime':
        dur = 1.45
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        f = 587.33 * pitch
        s = (
            0.55 * np.sin(2 * np.pi * f * t) * np.exp(-2.2 * t)
            + 0.28 * np.sin(2 * np.pi * (f * 2.02) * t) * np.exp(-3.4 * t)
            + 0.15 * np.sin(2 * np.pi * (f * 2.98) * t) * np.exp(-4.5 * t)
        )
        return (s * 0.62).astype(np.float32)

    if name == 'heartbeat':
        dur = 0.65
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        t1 = np.clip(t, 0, 1)
        t2 = np.clip(t - 0.22, 0, 1)
        b1 = np.sin(2 * np.pi * 56 * t1) * np.exp(-18 * t1)
        b2 = np.sin(2 * np.pi * 50 * t2) * np.exp(-16 * t2) * (t >= 0.22)
        return ((b1 * 0.75 + b2 * 0.58)).astype(np.float32)

    if name == 'flicker':
        dur = 0.42
        t = np.linspace(0, dur, int(SR * dur), endpoint=False)
        n = lowpass(rng.normal(0, 1.0, len(t)), 0.18)
        mod = (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 12 * t))) * np.sin(np.pi * (t / dur))
        return (n * mod * 0.72).astype(np.float32)

    # Default creak / mist swell
    dur = 0.48
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    s = np.sin(2 * np.pi * (185 * pitch + 40 * np.sin(14 * t)) * t) * np.sin(np.pi * (t / dur)) ** 2
    return (s * 0.35).astype(np.float32)


def make_noir_bgm(duration: float, mood: str = 'folklore') -> np.ndarray:
    n = int(SR * duration)
    out = np.zeros(n, dtype=np.float32)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(7711)

    # 1. Drone gelap bernafas perlahan (D1 + A1 + F2 minor misterius)
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * 0.14 * t)
    drone = (
        0.42 * np.sin(2 * np.pi * 55.0 * t)
        + 0.26 * np.sin(2 * np.pi * 82.41 * t + 0.4 * np.sin(2 * np.pi * 0.2 * t))
        + 0.15 * np.sin(2 * np.pi * 130.81 * t)
    ) * lfo
    out += (drone * 0.28).astype(np.float32)

    # 2. Desau angin malam halus di latar
    wind = lowpass(lowpass(rng.normal(0, 1.0, n).astype(np.float32), 0.025), 0.025)
    out += wind * (0.18 + 0.10 * np.sin(2 * np.pi * 0.11 * t))

    # 3. Denting nada minor/pelog Nusantara perlahan tiap 1.75 detik
    scale = [293.66, 311.13, 392.00, 440.00, 466.16, 587.33] # D - Eb - G - A - Bb - D (nuansa mistis pelog!)
    step = 1.75
    count = int(math.ceil(duration / step))
    for i in range(count):
        t0 = i * step + (0.25 if i % 2 else 0.0)
        if t0 >= duration:
            break
        freq = scale[(i * 2 + (i // 3)) % len(scale)]
        ndur = min(2.4, duration - t0)
        s0 = int(t0 * SR)
        s1 = min(n, s0 + int(ndur * SR))
        if s1 > s0:
            lt = np.arange(s1 - s0, dtype=np.float32) / SR
            atk = np.minimum(1.0, lt / 0.018)
            bell = (
                0.65 * np.sin(2 * np.pi * freq * lt) * np.exp(-1.7 * lt)
                + 0.22 * np.sin(2 * np.pi * (freq * 2.01) * lt) * np.exp(-2.8 * lt)
            )
            out[s0:s1] += (bell * atk * 0.14).astype(np.float32)

    fi = min(n, int(SR * 0.8))
    fo = min(n, int(SR * 1.2))
    out[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    out[n - fo:] *= np.linspace(1, 0, fo, dtype=np.float32)

    peak = float(np.max(np.abs(out))) or 1.0
    return (out / peak * 0.56).astype(np.float32)


def main():
    cues_path = ROOT / 'audio' / 'cues.json'
    if not cues_path.exists():
        raise SystemExit('GAGAL: audio/cues.json belum ada. Jalankan `node pipeline/audit.cjs` dulu.')

    data = json.loads(cues_path.read_text(encoding='utf-8'))
    dur = float(data.get('duration', 10.0))
    mood = str(data.get('bgmMood', 'folklore'))
    cues = data.get('cues', [])

    bgm = make_noir_bgm(dur, mood)
    write_wav_mono(ROOT / 'audio' / 'bgm.wav', bgm)

    sfx_buf = np.zeros(int(SR * dur), dtype=np.float32)
    for c in cues:
        t0 = float(c.get('t', 0.0))
        name = str(c.get('name', 'chime'))
        gain = float(c.get('gain', 0.62))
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
    print(f'[Nevan Noir Story Synth] LULUS ({dur:.2f}s, {len(cues)} SFX) -> bgm.wav & sfx.wav')


if __name__ == '__main__':
    main()
