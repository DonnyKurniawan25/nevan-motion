"""============================================================================
NEVAN NOIR STORY 2.5D PIPELINE — publish_kit.py
Otomatis menghasilkan paket publikasi siap lampir ke ChatGPT:
  out/publikasi-chatgpt.md
Berisi instruksi eksekusi otomatis ChatGPT, caption IG Reels/TikTok/YouTube,
Chapters akurat, & 3 Prompt Generate Thumbnail Dark Moonlit Comic!
============================================================================"""
import argparse
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def fmt_mmss(sec: float) -> str:
    s = max(0, int(round(float(sec))))
    m, r = divmod(s, 60)
    return f'{m:02d}:{r:02d}'


def load_episode_metadata(root: Path) -> dict:
    node_code = r"""
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = process.argv[1];
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const rel of ['src/config.js', 'src/words.js', 'src/episode.js']) {
  const p = path.join(root, rel);
  if (fs.existsSync(p)) {
    vm.runInContext(fs.readFileSync(p, 'utf8'), sandbox, { filename: rel });
  }
}
console.log(JSON.stringify({
  config: sandbox.window.EPISODE_CONFIG || {},
  episode: sandbox.window.EPISODE_DATA || { scenes: [] },
  voDuration: sandbox.window.VO_DURATION || 0,
  words: Array.isArray(sandbox.window.WORDS) ? sandbox.window.WORDS : [],
}));
"""
    try:
        res = subprocess.run(['node', '-e', node_code, str(root)], capture_output=True, text=True, encoding='utf-8', check=True)
        return json.loads(res.stdout)
    except Exception:
        return {'config': {}, 'episode': {'scenes': []}, 'voDuration': 0, 'words': []}


def build_publish_markdown(meta: dict, root: Path, cta_override: str = '') -> str:
    cfg = meta.get('config') or {}
    ep = meta.get('episode') or {}
    scenes = ep.get('scenes') or []
    words = meta.get('words') or []

    custom = {}
    pub_json = root / 'src' / 'publish.json'
    if pub_json.exists():
        try:
            custom = json.loads(pub_json.read_text(encoding='utf-8'))
        except Exception:
            custom = {}

    title = str(cfg.get('title') or 'Kisah Misteri & Mitos Nusantara').strip()
    fmt = str(cfg.get('format') or '9x16').strip()
    fps = int(cfg.get('fps') or 60)
    handle = str((cfg.get('brand') or {}).get('handle') or '@nevanmotion').strip()

    last_end = max([float(s.get('end') or 0) for s in scenes] + [float(meta.get('voDuration') or 0), float(ep.get('duration') or 0), 1.0])
    dur_str = fmt_mmss(last_end)

    cap_path = root / 'naskah-caption.txt'
    if cap_path.exists():
        transcript = cap_path.read_text(encoding='utf-8').strip()
    elif words:
        transcript = ' '.join(str(w[0]) for w in words if w).strip()
    else:
        transcript = '(Naskah VO belum tersedia)'

    cta_kw = cta_override.strip() or str(custom.get('ctaKeyword') or 'LANJUT').strip()
    chapters = []
    for i, sc in enumerate(scenes):
        st = float(sc.get('start') or 0)
        b0 = (sc.get('beats') or [{}])[0]
        lbl = f"{b0.get('eyebrow', '')} — {b0.get('title', sc.get('title') or sc.get('id') or f'Adegan {i+1}')}".strip(' —')
        chapters.append((fmt_mmss(st), lbl))
    chapters_md = '\n'.join(f'{ts} {lbl}' for ts, lbl in chapters) if chapters else '00:00 Pembukaan'

    first_sent = re.split(r'(?<=[.!?])\s+', transcript.strip())[0][:190] if transcript else title
    clean_words = [w for w in re.split(r'\s+', re.sub(r'[^\w\s&+-]', '', title)) if w]
    cover_top = str(custom.get('coverTop') or (' '.join(clean_words[:3]).upper() or 'MITOS NUSANTARA')).upper()
    cover_bot = str(custom.get('coverBot') or (' '.join(clean_words[3:6]).upper() or 'KISAH MISTERIUS!')).upper()
    pill_top = str(custom.get('pillTop') or ((scenes[0].get('beats') or [{}])[0].get('eyebrow') if scenes else 'MITOS NUSANTARA') or 'MITOS NUSANTARA').upper()

    hashtags = custom.get('hashtags') or ['MitosNusantara', 'CeritaRakyat', 'KisahMisteri', 'HororIndonesia', 'StorytellingIndonesia', 'MotionComic', 'FaktaUnik']
    ig_hashtags = ' '.join(f"#{re.sub(r'^#', '', h)}" for h in hashtags)
    tt_hashtags = ' '.join(f"#{re.sub(r'^#', '', h).lower()}" for h in hashtags[:7])
    yt_tags = ', '.join(custom.get('tags') or [title.lower(), 'mitos nusantara', 'cerita rakyat indonesia', 'kisah misteri horor', 'motion comic indonesia'])

    return f"""# 📦 PAKET PUBLIKASI DARK FOLKLORE / MYSTERY — SIAP LAMPIR KE CHATGPT

> **Cara Pakai Super Cepat:** Lampirkan file `publikasi-chatgpt.md` ini ke ChatGPT lalu ketik:
> **`Eksekusi semua instruksi di file ini sekarang!`**

---

## 🤖 INSTRUKSI EKSEKUSI OTOMATIS UNTUK CHATGPT

Halo ChatGPT! File ini adalah paket publikasi video **2.5D Dark Folklore / Mystery Motion Comic** dari skill **Nevan Noir Story**. Tolong eksekusi **SEMUA tahap berikut secara langsung dalam 1 respon**:

1. **TAHAP 1 — Finalisasi Semua Caption Publikasi (Bahasa Indonesia misterius, mengalir, bikin penasaran, siap copy-paste):**
   - **Instagram Reels:** 3 opsi *hook* kalimat pertama yang memicu rasa ingin tahu, 1 caption utama storytelling + CTA komentar **`"{cta_kw}"`** (atau tanya pengalaman penonton), hashtag terkurasi, & *pinned comment*.
   - **TikTok:** Caption ringkas bikin orang nonton sampai habis + SEO keywords + hashtag FYP.
   - **YouTube / Shorts:** 3 opsi judul CTR tinggi (maks. 65 karakter), deskripsi lengkap (**wajib pertahankan Chapters/Timestamps asli** di bawah), & SEO Tags.
2. **TAHAP 2 — LANGSUNG GENERATE GAMBAR THUMBNAIL & COVER (WAJIB PANGGIL TOOL IMAGE GENERATION!):**
   - Setelah menulis caption, **langsung generate 2 gambar** menggunakan tool Image Generation kamu memakai **Prompt A (Cover Vertikal `9:16` / `2:3` aman crop grid `4:5`)** dan **Prompt B (Thumbnail Horizontal YouTube `16:9`)** di Bagian 4 di bawah!
   - Pertahankan **teks Bahasa Indonesia di gambar 100% akurat tanpa typo**, gaya ilustrasi komik tinta gelap cel-shaded bermandikan cahaya bulan biru gelap vs lentera minyak kuning hangat!

---

## 📌 1. DATA ASLI EPISODE

- **Judul Episode:** {title}
- **Kreator / Handle:** `{handle}`
- **Gaya Visual:** 2.5D Dark Ink Motion Comic (`{fmt}` @ `{fps} fps`, durasi `{dur_str}`)
- **Kata Kunci CTA:** **`{cta_kw}`**

### Chapters / Timestamps Akurat
```text
{chapters_md}
```

### Transkrip VO Asli
> {transcript.replace(chr(10), chr(10) + '> ')}

---

## 📱 2. DRAFT CAPTION SOSIAL MEDIA

### A. Instagram Reels
```text
{first_sent} 🕯️🌙

Kisah rakyat & mitos Nusantara ini masih sering diceritakan turun-temurun sampai hari ini — termasuk cara unik orang tua zaman dulu menangkalnya!

Pernah dengar kisah serupa di daerahmu? Tulis ceritamu di komentar atau ketik "{cta_kw}" kalau mau bahas mitos Nusantara lainnya! 👇

{ig_hashtags}
```

### B. TikTok
```text
{first_sent} 🕯️🌙 Menurut kamu ini fakta atau cuma mitos? Komen pendapatmu atau ketik "{cta_kw}" untuk kisah berikutnya! 👇

{tt_hashtags}
```

---

## ▶️ 3. PAKET PUBLIKASI YOUTUBE & SHORTS

### 3 Opsi Judul YouTube (CTR Tinggi)
1. **{title}**
2. **{cover_top.title()} — {cover_bot.title()} (Mitos Nusantara)**
3. **Pernah Dengar Kisah Ini? {title[:42].strip()}**

### Deskripsi YouTube Siap Tempel
```text
{first_sent}

Di episode 2.5D Motion Comic ({handle}) kali ini, kita mengulas kisah: {title}.

⏱️ CHAPTERS / TIMESTAMPS:
{chapters_md}

💬 Mau request mitos, cerita rakyat, atau kisah misteri dari daerahmu untuk episode berikutnya? Tulis di kolom komentar!

{ig_hashtags} #Shorts
```

### SEO Tags YouTube
```text
{yt_tags}
```

---

## 🎨 4. PROMPT GENERATE GAMBAR THUMBNAIL & COVER (SIAP EKSEKUSI CHATGPT)

### Prompt A — Cover Vertikal `9:16` / `2:3` (IG Reels, TikTok & Shorts — Aman Crop Grid `4:5`)
```text
Create a haunting, ultra-crisp vertical 9:16 (or 2:3) social media cover styled as a cel-shaded Indonesian dark folklore graphic novel / ink motion comic.
Visual scene: Moonlit traditional Javanese wooden bamboo corridor at midnight with drifting low mist, dark indigo-teal shadows, two warm flickering amber kerosene lanterns hanging on wooden beams, soft glowing fireflies, and dark grass silhouettes framing the bottom edge. Mysterious atmospheric lighting with strong cold-blue moonlight vs warm-amber lantern contrast.
Composition & Safe Zone: Keep ALL text strictly inside the middle-upper 4:5 safe zone so nothing gets cropped in Instagram's profile grid.
Typography (bold, razor-sharp, zero spelling mistakes, crisp black outline + shadow):
- Small tracked cool-grey uppercase eyebrow: "{pill_top}"
- Giant bold pure-white uppercase headline: "{cover_top}"
- Bold glowing golden-amber (#FACC15) impact subtitle underneath: "{cover_bot}"
Clean ink outlines, graphic-novel cel shading, dramatic suspenseful mood, zero watermark, ultra-clean commercial cover design.
```

### Prompt B — Thumbnail Horizontal `16:9` (YouTube High-CTR Mystery Thumbnail)
```text
Create a dramatic horizontal 16:9 YouTube thumbnail styled as a cel-shaded dark ink folklore graphic novel.
Left side (48% width): Deep shadowy vignette background with giant ultra-bold stacked Indonesian headline:
- Small muted grey uppercase eyebrow: "{pill_top}"
- Huge bold pure white sans-serif text with thick black outline: "{cover_top}"
- Huge glowing amber-gold (#FACC15) sans-serif text underneath: "{cover_bot}"
Right side (52% width): Atmospheric moonlit traditional Indonesian village wooden house & flickering warm kerosene oil lamp casting glowing golden light through drifting midnight mist, mysterious shadowy doorway with subtle pale eerie glow.
Cinematic graphic-novel ink linework, strong warm-amber vs deep-teal contrast, razor-sharp mobile readability, zero watermark.
```

### Prompt C — Alternatif Cover Minimalis Dark Noir `9:16`
```text
Create a sleek minimalist dark-noir vertical 9:16 editorial Reels cover with deep midnight charcoal-indigo backdrop (#0A1016), subtle mist texture, a single glowing warm antique kerosene oil lamp in the lower center casting soft golden light upward, and crisp oversized bold Indonesian typography centered in the 4:5 safe zone:
- Small tracked silver label: "{pill_top}"
- Giant bold white title: "{cover_top}"
- Warm amber-gold accent line: "{cover_bot}"
High-contrast thriller book cover aesthetic, zero clutter, ultra-readable on Instagram profile grid.
```
""".strip() + '\n'


def main():
    ap = argparse.ArgumentParser(description='Buat file publikasi-chatgpt.md untuk Nevan Noir Story 2.5D.')
    ap.add_argument('--cta', default='', help='Override kata kunci CTA')
    ap.add_argument('--out', default='publikasi-chatgpt.md', help='Nama file output di out/')
    args = ap.parse_args()

    meta = load_episode_metadata(ROOT)
    md = build_publish_markdown(meta, ROOT, cta_override=args.cta)
    out_dir = ROOT / 'out'
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / args.out
    out_path.write_text(md, encoding='utf-8')
    print(f'[Nevan Noir Story Publish] LULUS -> {out_path}')


if __name__ == '__main__':
    main()
