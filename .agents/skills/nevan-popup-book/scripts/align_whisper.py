"""============================================================================
NEVAN MOTION 3D v2.0 — align_whisper.py
Menyelaraskan audio/vo.wav menjadi WORDS + SPEECH_ENV (30Hz) untuk lip-sync.
============================================================================"""
import argparse
import difflib
import json
import re
import wave
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel


def norm_word(w: str) -> str:
    return re.sub(r'[^a-z0-9]', '', w.lower())


def snap_to_script(whisper_words, script_text: str):
    # Buang tag audio ElevenLabs v4 seperti [pause], [warmly], [excited] agar tidak masuk ke caption!
    cleaned = re.sub(r'\[[^\]]+\]', ' ', script_text)
    script_tokens = [t for t in re.split(r'\s+', cleaned.strip()) if t]
    if not script_tokens or not whisper_words:
        return whisper_words

    w_norm = [norm_word(w[0]) for w in whisper_words]
    s_norm = [norm_word(t) for t in script_tokens]
    sm = difflib.SequenceMatcher(None, w_norm, s_norm, autojunk=False)
    aligned = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1):
                _, st, en = whisper_words[i1 + k]
                aligned.append([script_tokens[j1 + k], st, en])
        elif tag == 'replace':
            t0 = whisper_words[i1][1]
            t1 = whisper_words[i2 - 1][2]
            span = max(0.06, t1 - t0)
            chunk = script_tokens[j1:j2]
            weights = [max(1, len(norm_word(c))) for c in chunk]
            total_w = sum(weights)
            cur = t0
            for c, wt in zip(chunk, weights):
                dt = span * (wt / total_w)
                aligned.append([c, round(cur, 3), round(cur + dt, 3)])
                cur += dt
        elif tag == 'delete':
            for k in range(i1, i2):
                tok, st, en = whisper_words[k]
                if en - st > 0.65:
                    aligned.append([tok, st, en])
        elif tag == 'insert':
            ref_t = aligned[-1][2] if aligned else (whisper_words[min(i1, len(whisper_words) - 1)][1])
            for c in script_tokens[j1:j2]:
                aligned.append([c, round(ref_t, 3), round(ref_t + 0.14, 3)])
                ref_t += 0.14
    return aligned


def compute_speech_envelope(vo_path: Path, env_hz: int = 30):
    with wave.open(str(vo_path), 'rb') as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
        if ch > 1:
            raw = raw.reshape(-1, ch).mean(axis=1)
    dur = len(raw) / sr
    hop = max(1, int(round(sr / env_hz)))
    n_bins = int(np.ceil(len(raw) / hop))
    rms = np.zeros(n_bins, dtype=np.float64)
    for i in range(n_bins):
        seg = raw[i * hop : (i + 1) * hop]
        if len(seg) > 0:
            rms[i] = float(np.sqrt(np.mean(seg * seg)))
    p95 = float(np.percentile(rms, 95)) if len(rms) else 0.1
    norm = np.clip(rms / max(0.02, p95), 0.0, 1.0)
    norm = np.where(norm < 0.09, 0.0, (norm - 0.09) / 0.91)
    return dur, [round(float(v), 2) for v in norm]


def main():
    ap = argparse.ArgumentParser(description='Align VO ke src/words.js + SPEECH_ENV lip-sync.')
    ap.add_argument('project', help='Folder proyek episode')
    ap.add_argument('--model', default='small')
    ap.add_argument('--lang', default='id')
    ap.add_argument('--script', default='')
    args = ap.parse_args()

    proj = Path(args.project).resolve()
    vo_path = proj / 'audio' / 'vo.wav'
    if not vo_path.exists():
        raise SystemExit(f'GAGAL: {vo_path} tidak ditemukan.')

    model = WhisperModel(args.model, device='cpu', compute_type='int8')
    segments, _ = model.transcribe(str(vo_path), language=args.lang, word_timestamps=True)
    words = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            tok = w.word.strip()
            if tok:
                words.append([tok, round(float(w.start), 3), round(float(w.end), 3)])

    if args.script:
        sp = Path(args.script).resolve()
        if sp.exists():
            words = snap_to_script(words, sp.read_text(encoding='utf-8'))

    vo_dur, env = compute_speech_envelope(vo_path, env_hz=30)
    out_js = proj / 'src' / 'words.js'
    out_js.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        '/* Timestamp per kata & amplop lip-sync — Nevan Motion 3D */',
        "'use strict';",
        f'window.VO_DURATION = {vo_dur:.3f};',
        'window.SPEECH_ENV_HZ = 30;',
        'window.SPEECH_ENV = ' + json.dumps(env) + ';',
        'window.WORDS = [',
    ]
    for w in words:
        lines.append(f'  {json.dumps(w, ensure_ascii=False)},')
    lines.append('];\n')
    out_js.write_text('\n'.join(lines), encoding='utf-8')
    print(f'[Nevan Motion 3D Align] LULUS {len(words)} kata | VO={vo_dur:.2f}s -> {out_js}')


if __name__ == '__main__':
    main()
