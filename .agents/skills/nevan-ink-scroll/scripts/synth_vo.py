"""============================================================================
NEVAN MOTION 3D v2.0 — synth_vo.py
Menghasilkan audio/vo.wav (48 kHz mono PCM) dari Edge-TTS atau file audio user.
============================================================================"""
import argparse
import asyncio
import json
import subprocess
from pathlib import Path


async def run_edge_tts(text: str, voice: str, rate: str, pitch: str, out_mp3: Path):
    import edge_tts
    comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
    await comm.save(str(out_mp3))


def probe_duration(wav_path: Path) -> float:
    out = subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'json', str(wav_path)
    ], text=True)
    return float(json.loads(out)['format']['duration'])


def main():
    ap = argparse.ArgumentParser(description='Siapkan audio/vo.wav 48kHz mono untuk Nevan Motion 3D.')
    ap.add_argument('project', help='Folder proyek episode')
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument('--text', help='Teks naskah VO langsung')
    src.add_argument('--text-file', help='Path file teks naskah (.txt)')
    src.add_argument('--input', help='Path audio VO eksternal (.wav/.mp3/.m4a)')
    ap.add_argument('--voice', default='id-ID-ArdiNeural', help='Suara Edge-TTS')
    ap.add_argument('--rate', default='+6%', help='Kecepatan bicara Edge-TTS')
    ap.add_argument('--pitch', default='+0Hz', help='Nada suara Edge-TTS')
    ap.add_argument('--pad-tail', type=float, default=0.35, help='Tambahan jeda akhir (detik)')
    args = ap.parse_args()

    proj = Path(args.project).resolve()
    audio_dir = proj / 'audio'
    audio_dir.mkdir(parents=True, exist_ok=True)
    out_wav = audio_dir / 'vo.wav'

    if args.input:
        raw_input = Path(args.input).resolve()
        if not raw_input.exists():
            raise SystemExit(f'GAGAL: file audio tidak ditemukan: {raw_input}')
        tmp_mp3 = None
    else:
        text = Path(args.text_file).resolve().read_text(encoding='utf-8').strip() if args.text_file else args.text.strip()
        if not text:
            raise SystemExit('GAGAL: naskah VO kosong.')
        tmp_mp3 = audio_dir / '_vo_raw.mp3'
        print(f'[Nevan Motion 3D VO] Sintesis Edge-TTS ({args.voice}, rate={args.rate})...')
        asyncio.run(run_edge_tts(text, args.voice, args.rate, args.pitch, tmp_mp3))
        raw_input = tmp_mp3

    af = f'highpass=f=70,dynaudnorm=f=150:g=15,apad=pad_dur={args.pad_tail:.2f}'
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', str(raw_input),
        '-af', af, '-ar', '48000', '-ac', '1', '-sample_fmt', 's16', str(out_wav)
    ], check=True)
    if tmp_mp3 and tmp_mp3.exists():
        tmp_mp3.unlink(missing_ok=True)
    dur = probe_duration(out_wav)
    print(f'[Nevan Motion 3D VO] LULUS -> {out_wav} ({dur:.2f} detik)')


if __name__ == '__main__':
    main()
