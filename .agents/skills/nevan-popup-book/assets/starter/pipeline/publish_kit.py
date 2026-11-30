"""============================================================================
NEVAN POP-UP BOOK 3D PIPELINE — publish_kit.py
Otomatis menghasilkan paket publikasi siap lampir ke ChatGPT:
  out/publikasi-chatgpt.md
Berisi:
  - Instruksi eksekusi otomatis untuk ChatGPT (caption + langsung generate gambar)
  - Caption Instagram Reels, TikTok, Threads/X, Pinned Comment, & Template DM
  - Judul, Deskripsi, Chapters/Timestamps otomatis, & SEO Tags YouTube / Shorts
  - 3 Prompt Generate Image Thumbnail/Cover bergaya 3D Pop-Up Storybook Diorama!
Pakai:
  python pipeline/publish_kit.py [--cta "MAU"] [--out publikasi-chatgpt.md]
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
  episode: sandbox.window.EPISODE_DATA || { pages: [] },
  voDuration: sandbox.window.VO_DURATION || 0,
  words: Array.isArray(sandbox.window.WORDS) ? sandbox.window.WORDS : [],
}));
"""
    try:
        res = subprocess.run(['node', '-e', node_code, str(root)], capture_output=True, text=True, encoding='utf-8', check=True)
        return json.loads(res.stdout)
    except Exception:
        return {'config': {}, 'episode': {'pages': []}, 'voDuration': 0, 'words': []}


def build_publish_markdown(meta: dict, root: Path, cta_override: str = '') -> str:
    cfg = meta.get('config') or {}
    ep = meta.get('episode') or {}
    pages = ep.get('pages') or []
    words = meta.get('words') or []

    custom = {}
    pub_json = root / 'src' / 'publish.json'
    if pub_json.exists():
        try:
            custom = json.loads(pub_json.read_text(encoding='utf-8'))
        except Exception:
            custom = {}

    title = str(cfg.get('title') or 'Kisah Dokumenter Buku Pop-Up 3D').strip()
    fmt = str(cfg.get('format') or '16x9').strip()
    fps = int(cfg.get('fps') or 60)
    handle = str((cfg.get('brand') or {}).get('handle') or '@nevanmotion').strip()

    last_end = max([float(p.get('end') or 0) for p in pages] + [float(meta.get('voDuration') or 0), float(ep.get('duration') or 0), 1.0])
    dur_str = fmt_mmss(last_end)

    cap_path = root / 'naskah-caption.txt'
    if cap_path.exists():
        transcript = cap_path.read_text(encoding='utf-8').strip()
    elif words:
        transcript = ' '.join(str(w[0]) for w in words if w).strip()
    else:
        transcript = '(Naskah VO belum tersedia)'

    cta_kw = cta_override.strip() or str(custom.get('ctaKeyword') or 'LANJUT').strip()
    chapters = [(fmt_mmss(float(p.get('start') or 0)), str(p.get('chapter') or p.get('id') or f'Bab {i + 1}')) for i, p in enumerate(pages)]
    chapters_md = '\n'.join(f'{ts} {lbl}' for ts, lbl in chapters) if chapters else '00:00 Pembukaan'

    first_sent = re.split(r'(?<=[.!?])\s+', transcript.strip())[0][:190] if transcript else title
    clean_words = [w for w in re.split(r'\s+', re.sub(r'[^\w\s&+-]', '', title)) if w]
    cover_top = str(custom.get('coverTop') or (' '.join(clean_words[:3]).upper() or 'KISAH NYATA')).upper()
    cover_bot = str(custom.get('coverBot') or (' '.join(clean_words[3:6]).upper() or 'BUKU POP-UP 3D')).upper()
    pill_top = str(custom.get('pillTop') or (pages[0].get('chapter') if pages else 'DOKUMENTER POP-UP 3D')).upper()

    cutout_types = []
    for pg in pages:
        for co in (pg.get('cutouts') or []):
            t = co.get('type')
            if t and t not in cutout_types:
                cutout_types.append(t)
    diorama_desc = ', '.join(cutout_types[:6]) or 'paper cutout architecture, trees, characters, warm glowing paper lanterns'

    hashtags = custom.get('hashtags') or ['DokumenterSejarah', 'StorytellingIndonesia', 'BukuPopUp3D', 'KisahNyata', 'EdukasiSejarah', 'AnimasiKertas', 'KontenEdukasi']
    ig_hashtags = ' '.join(f"#{re.sub(r'^#', '', h)}" for h in hashtags)
    tt_hashtags = ' '.join(f"#{re.sub(r'^#', '', h).lower()}" for h in hashtags[:7])
    yt_tags = ', '.join(custom.get('tags') or [title.lower(), 'dokumenter sejarah indonesia', 'animasi buku pop up 3d', 'storytelling sejarah', 'kisah nyata nusantara'])

    return f"""# 📦 PAKET PUBLIKASI DOKUMENTER POP-UP 3D — SIAP LAMPIR KE CHATGPT

> **Cara Pakai Super Cepat:** Lampirkan file `publikasi-chatgpt.md` ini ke ChatGPT lalu ketik:
> **`Eksekusi semua instruksi di file ini sekarang!`**

---

## 🤖 INSTRUKSI EKSEKUSI OTOMATIS UNTUK CHATGPT

Halo ChatGPT! File ini adalah paket publikasi video dokumenter **3D Pop-Up Storybook** dari skill **Nevan Pop-Up Book 3D**. Tolong eksekusi **SEMUA tahap berikut secara langsung dalam 1 respon**:

1. **TAHAP 1 — Finalisasi Semua Caption Publikasi (Bahasa Indonesia dramatis, hangat, informatif, siap copy-paste):**
   - **Instagram Reels:** 3 opsi *hook* pembuka yang memancing rasa ingin tahu, 1 caption storytelling utama + CTA komentar **`"{cta_kw}"`**, hashtag terkurasi, & *pinned comment*.
   - **TikTok:** Caption ringkas memancing diskusi + keyword SEO + hashtag FYP.
   - **YouTube / Shorts:** 3 opsi judul CTR dokumenter tinggi (maks. 65 karakter), deskripsi lengkap (**wajib pertahankan Chapters/Timestamps asli** di bawah), & SEO Tags.
2. **TAHAP 2 — LANGSUNG GENERATE GAMBAR THUMBNAIL & COVER (WAJIB PANGGIL TOOL IMAGE GENERATION!):**
   - Setelah menulis caption, **langsung generate 2 gambar** menggunakan tool Image Generation kamu memakai **Prompt A (Thumbnail YouTube `16:9` bergaya Buku Pop-Up Kertas 3D)** dan **Prompt B (Cover Vertikal `9:16` / `2:3` aman crop `4:5`)** di Bagian 4 di bawah!
   - Pastikan **teks Bahasa Indonesia di gambar 100% akurat tanpa typo**, ukuran huruf besar, kontras tinggi, dan bernuansa sinematik hangat seperti diorama buku pop-up kertas asli di atas meja kayu!

---

## 📌 1. DATA ASLI EPISODE

- **Judul Episode:** {title}
- **Kreator / Handle:** `{handle}`
- **Gaya Visual:** 3D Pop-Up Paper Diorama Book (`{fmt}` @ `{fps} fps`, durasi `{dur_str}`)
- **Kata Kunci CTA:** **`{cta_kw}`**

### Chapters / Timestamps Akurat
```text
{chapters_md}
```

### Transkrip VO Asli
> {transcript.replace(chr(10), chr(10) + '> ')}

---

## 📱 2. DRAFT CAPTION SOSIAL MEDIA

### A. Instagram Reels / Feed
```text
{first_sent} 📖✨

Kisah lengkapnya kami hadirkan dalam diorama buku pop-up kertas 3D — simak dari awal sampai akhir biar gak ketinggalan detail pentingnya!

Menurut kamu, bagian mana yang paling bikin merinding? Tulis pendapatmu atau komen "{cta_kw}" kalau mau dibikinin kisah sejarah lainnya! 👇

{ig_hashtags}
```

### B. TikTok
```text
{first_sent} 📖🔥 Simak kisah lengkapnya dalam format buku pop-up 3D! Mau bahas kisah apa lagi berikutnya? Komen "{cta_kw}" di bawah 👇

{tt_hashtags}
```

---

## ▶️ 3. PAKET PUBLIKASI YOUTUBE

### 3 Opsi Judul YouTube (CTR Dokumenter)
1. **{title}**
2. **{cover_top.title()} — {cover_bot.title()} (Kisah Nyata Pop-Up 3D)**
3. **Kisah yang Jarang Dibahas: {title[:44].strip()}**

### Deskripsi YouTube Siap Tempel
```text
{first_sent}

Di episode dokumenter buku pop-up 3D ({handle}) kali ini, kita menelusuri kisah: {title}.

⏱️ CHAPTERS / TIMESTAMPS:
{chapters_md}

💬 Mau request kisah sejarah, biografi, atau cerita rakyat berikutnya dalam gaya 3D Pop-Up Book? Tulis di kolom komentar!

{ig_hashtags}
```

### SEO Tags YouTube
```text
{yt_tags}
```

---

## 🎨 4. PROMPT GENERATE GAMBAR THUMBNAIL & COVER (SIAP EKSEKUSI CHATGPT)

### Prompt A — Thumbnail Horizontal `16:9` (YouTube Cinematic Pop-Up Book Diorama)
```text
Create a cinematic 16:9 YouTube documentary thumbnail styled as a handcrafted 3D pop-up paper diorama book open on a dark warm walnut wooden desk.
Diorama scene (right & center-right): Tactile matte cardstock paper cutouts with crisp off-white die-cut paper borders standing upright from an open hardcover book with a center spine crease, depicting elements from: {diorama_desc}. Warm glowing miniature paper lanterns cast golden light and dramatic soft shadows across the textured parchment floor and starry/dramatic paper sky backdrop.
Typography (left side, ultra-sharp, zero spelling mistakes, high contrast against rich dark warm-charcoal vignette):
- Small sleek documentary badge with red vertical left accent bar: "{pill_top}"
- Giant bold editorial serif/sans Indonesian headline:
  Line 1 (crisp warm ivory #F3EFE6): "{cover_top}"
  Line 2 (glowing antique gold #F4C95D): "{cover_bot}"
Lighting & Finish: Atmospheric warm amber lantern glow vs deep moonlit teal shadows, visible fine paper grain, shallow depth of field, zero clutter, no watermark, Netflix documentary meets handcrafted pop-up book aesthetic.
```

### Prompt B — Cover Vertikal `9:16` / `2:3` (IG Reels, TikTok & Shorts — Aman Crop Grid `4:5`)
```text
Create a dramatic vertical 9:16 (or 2:3) social media cover styled as a handcrafted 3D pop-up paper diorama book open on a dark wooden table.
Keep ALL headline text and main focal diorama strictly inside the center 4:5 safe zone so nothing gets cropped in Instagram's profile grid.
Center visual: Detailed layered matte paper cutouts with crisp off-white die-cut borders standing upright from an open vintage storybook ({diorama_desc}), illuminated by warm glowing hanging paper lanterns with soft cinema shadows.
Typography (bold, razor-sharp, zero typos, high contrast):
- Top dark translucent documentary tag with crimson left accent bar: "{pill_top}"
- Bold 2-line Indonesian headline centered cleanly above the diorama:
  Line 1 (warm ivory white): "{cover_top}"
  Line 2 (warm golden amber #F4C95D): "{cover_bot}"
Cinema moody lighting, tactile paper fiber texture, rich shadow depth, ultra-clean storytelling cover.
```

### Prompt C — Alternatif Cover Vintage Editorial `9:16` (Gaya Sampul Buku Klasik)
```text
Create a vertical 9:16 vintage illustrated storybook cover with warm textured cream parchment background (#E8DFCE), subtle double-line classic frame, a bold red wax seal emblem in the corner, and a crisp 3D pop-up paper cutout silhouette centerpiece rising from an open book spine at the bottom center.
Centered bold editorial typography (zero typos):
- Small tracked crimson header: "{pill_top}"
- Giant bold deep espresso (#1E1812) title: "{cover_top}"
- Highlighted antique-gold banner underneath: "{cover_bot}"
Tactile archival paper grain, museum-quality book design, super readable on mobile feeds.
```
""".strip() + '\n'


def main():
    ap = argparse.ArgumentParser(description='Buat file publikasi-chatgpt.md untuk episode Nevan Pop-Up Book 3D.')
    ap.add_argument('--cta', default='', help='Override kata kunci CTA')
    ap.add_argument('--out', default='publikasi-chatgpt.md', help='Nama file output di out/')
    args = ap.parse_args()

    meta = load_episode_metadata(ROOT)
    md = build_publish_markdown(meta, ROOT, cta_override=args.cta)
    out_dir = ROOT / 'out'
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / args.out
    out_path.write_text(md, encoding='utf-8')
    print(f'[Nevan Pop-Up Book Publish] LULUS -> {out_path}')


if __name__ == '__main__':
    main()
