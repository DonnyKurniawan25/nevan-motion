"""============================================================================
NEVAN INK SCROLL PIPELINE — publish_kit.py
Otomatis menghasilkan out/publikasi-chatgpt.md (Siap dilampirkan ke ChatGPT
untuk mengeksekusi caption IG/TikTok/Shorts, deskripsi YouTube + chapters,
dan 3 prompt generate thumbnail bergaya Sumi-e Ink Wash + Crimson Accent).
============================================================================"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read_js_field(text: str, key: str, default: str = '') -> str:
    m = re.search(rf"{key}\s*:\s*(['\"])(.*?)\1", text)
    return m.group(2) if m else default


def read_js_array(text: str, key: str):
    m = re.search(rf"{key}\s*:\s*\[(.*?)\]", text, re.S)
    if not m:
        return []
    return re.findall(r"['\"]([^'\"]+)['\"]", m.group(1))


def fmt_ts(sec: float) -> str:
    s = max(0, int(round(sec)))
    return f'{s // 60:02d}:{s % 60:02d}'


def main():
    cfg_js = (ROOT / 'src' / 'config.js').read_text(encoding='utf-8') if (ROOT / 'src' / 'config.js').exists() else ''
    ep_js = (ROOT / 'src' / 'episode.js').read_text(encoding='utf-8') if (ROOT / 'src' / 'episode.js').exists() else ''
    cues_p = ROOT / 'audio' / 'cues.json'
    dur = 35.0
    if cues_p.exists():
        dur = float(json.loads(cues_p.read_text(encoding='utf-8')).get('duration', 35.0))

    title = read_js_field(cfg_js, 'title', 'Legenda & Pantangan Nusantara')
    handle = read_js_field(cfg_js, 'handle', '@nevanmotion')
    fmt = read_js_field(cfg_js, 'format', '9x16')
    topic = read_js_field(cfg_js, 'topic', title)
    niche = read_js_field(cfg_js, 'niche', 'Legenda Nusantara, Mitos & Sejarah Tradisional')
    cta = read_js_field(cfg_js, 'cta', 'Pernah dengar kisah serupa di daerahmu? Ceritakan di komentar!')
    tags = read_js_array(cfg_js, 'tags') or ['mitosnusantara', 'ceritarakyat', 'sejarah', 'sumie', 'legenda']

    words_txt = ''
    if (ROOT / 'src' / 'words.js').exists():
        wjs = (ROOT / 'src' / 'words.js').read_text(encoding='utf-8')
        w_list = re.findall(r"\[\s*['\"]([^'\"]+)['\"]\s*,", wjs) or re.findall(r"word\s*:\s*['\"]([^'\"]+)['\"]", wjs)
        words_txt = ' '.join(w.lstrip('\ufeff') for w in w_list)

    scene_matches = re.findall(r"id\s*:\s*['\"]([^'\"]+)['\"].*?start\s*:\s*([\d.]+).*?(?:title\s*:\s*['\"]([^'\"]*)['\"])?", ep_js, re.S)
    chapters_md = []
    for sid, st, tl in scene_matches:
        label = tl.strip() if tl and tl.strip() else sid.replace('_', ' ').title()
        chapters_md.append(f'- `{fmt_ts(float(st))}` — {label}')
    if not chapters_md:
        chapters_md = ['- `00:00` — Pantangan & Pembuka', f'- `{fmt_ts(dur * 0.35)}` — Asal-Usul Legenda', f'- `{fmt_ts(dur * 0.78)}` — Fakta Penutup']

    hashtags = ' '.join(f'#{t.lstrip("#")}' for t in tags[:8])
    aspect_note = 'vertical 9:16 portrait (1080x1920)' if fmt == '9x16' else 'widescreen 16:9 YouTube thumbnail (1280x720)'

    md = f"""# 🚀 PAKET PUBLIKASI CHATGPT — {title}

> **Instruksi ke ChatGPT (Langsung Eksekusi!):**
> Kamu adalah Social Media Strategist & Fine-Art Director profesional untuk channel storytelling budaya & mitos bergaya **Sumi-e Ink Wash di atas Kertas Beras Antik dengan Aksen Merah Vermilion** ({niche}).
> Berdasarkan data episode di bawah ini, **eksekusi semua langkah berikut dalam satu respons (dan langsung generate gambar thumbnail-nya!)**:
> 1. Buat **3 variasi Caption Instagram Reels / TikTok / YouTube Shorts** (Hook mistis puitis 1 baris, ringkasan cerita rakyat yang bikin penasaran, CTA diskusi daerah, + hashtag).
> 2. Buat **Judul, Deskripsi, Chapters, & Tags SEO YouTube**.
> 3. Langsung **generate 1 gambar thumbnail utama** menggunakan **Prompt Thumbnail #1** di bawah ini.

---

## 📌 Ringkasan Episode
- **Judul**: {title}
- **Kreator**: {handle}
- **Gaya Visual**: 2.5D Sumi-e Ink Wash Scroll + Crimson Vermilion Accents (`nevan-ink-scroll`)
- **Format & Durasi**: `{fmt}` · `{dur:.1f} detik`
- **Topik**: {topic}
- **CTA Utama**: {cta}
- **Transkrip VO**:
  > {words_txt or '(Lihat naskah-elevenlabs-v4.txt di folder episode)'}

---

## 📱 Draft Caption Reels / TikTok / Shorts (Siap Poles ChatGPT)
**Hook:** Kalau malam di hutan dengar gonggongan anjing padahal tak ada siapa-siapa… jangan sekali-kali panjat pohon! 🌕🌲
**Isi:** Inilah kisah kuno **{title}** — legenda Melayu & Kalimantan yang dicatat sejak 1900 tentang kutukan seorang pemburu yang terus menengadah ke langit selamanya.
**CTA:** {cta}
**Hashtags:** {hashtags} #nevanmotion #storytellingnusantara

---

## ▶️ Draft Deskripsi & Chapters YouTube
**Judul Rekomendasi:** {title} | Legenda & Mitos Nusantara (Animasi Lukisan Tinta Sumi-e)
**Chapters:**
{chr(10).join(chapters_md)}

**Tag SEO:** {', '.join(tags)}, mitos melayu, legenda kalimantan, hantu pemburu, antu gerasi, animasi sumi-e, {handle.lstrip('@')}

---

## 🎨 3 Prompt Generate Gambar Thumbnail di ChatGPT (Sumi-e Ink Wash + Crimson Accent)

### Prompt Thumbnail #1 — Bulan Darah & Kawanan Anjing Pemburu (Rekomendasi Utama!)
```text
Create a museum-grade traditional Sumi-e ink wash and watercolor illustration on aged warm cream Xuan rice paper ({aspect_note}). A huge ominous crimson-vermilion blood moon glows softly behind swirling charcoal-black ink mist clouds while silhouettes of spectral black hunting hounds leap upward across the foggy sky toward the red moon. Expressive calligraphy dry-brush strokes, organic ink splatter, delicate paper fiber texture, dramatic minimalist composition, NO text, NO watermarks, NO borders. Leave clean parchment space at the top-left for title overlays.
```

### Prompt Thumbnail #2 — Close-Up Kutukan Daun Merah (Dramatis & Unik!)
```text
Create a haunting traditional Sumi-e charcoal ink wash portrait on aged warm beige rice paper ({aspect_note}). Extreme close-up of a serene yet cursed ancient Malay hunter with eyes closed peacefully, painted in expressive wet-on-wet monochrome ink washes and fine brush linework, with a single vivid deep-crimson red sprout of three leaves emerging dramatically from his lips as the ONLY color accent in the entire painting. Authentic rice paper grain, subtle ink splatters, NO text, NO watermarks.
```

### Prompt Thumbnail #3 — Siluet Pemburu di Bulan Purnama & Rumah Panggung Hutan (Epik!)
```text
Create a poetic traditional Sumi-e ink wash landscape painting on warm aged parchment rice paper ({aspect_note}). In the upper center, a glowing white full moon ringed by blooming dark charcoal ink clouds frames the stark silhouette of an ancient forest hunter holding a spear flanked by four hunting dogs on a hilltop. Below lies a misty tropical rainforest river with a traditional wooden stilt hut rendered in delicate wet ink washes. Strictly monochrome black and sepia ink on aged cream paper, NO text, NO UI.
```
"""

    out_path = ROOT / 'out' / 'publikasi-chatgpt.md'
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(md.strip() + '\n', encoding='utf-8')
    print(f'[Nevan Ink Scroll Publish Kit] Tersimpan -> {out_path}')


if __name__ == '__main__':
    main()
