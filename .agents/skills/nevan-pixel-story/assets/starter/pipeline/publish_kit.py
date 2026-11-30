"""============================================================================
NEVAN PIXEL STORY PIPELINE — publish_kit.py
Otomatis menghasilkan out/publikasi-chatgpt.md (Siap dilampirkan ke ChatGPT
untuk mengeksekusi caption IG/TikTok/Shorts, deskripsi YouTube + chapters,
dan 3 prompt generate gambar thumbnail bergaya 16-bit Cozy Anime Pixel Art).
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
    dur = 25.0
    if cues_p.exists():
        dur = float(json.loads(cues_p.read_text(encoding='utf-8')).get('duration', 25.0))

    title = read_js_field(cfg_js, 'title', 'Fakta Psikologi Relatable')
    handle = read_js_field(cfg_js, 'handle', '@nevanmotion')
    fmt = read_js_field(cfg_js, 'format', '9x16')
    topic = read_js_field(cfg_js, 'topic', title)
    niche = read_js_field(cfg_js, 'niche', 'Psikologi & Sains Relatable')
    cta = read_js_field(cfg_js, 'cta', 'Relate banget? Share ke temanmu yang suka bikin deg-degan!')
    tags = read_js_array(cfg_js, 'tags') or ['psikologi', 'faktaunik', 'pixelart', 'relatable', 'sains']

    # Ekstrak transkrip singkat dari src/words.js (mendukung format tuple maupun objek)
    words_txt = ''
    if (ROOT / 'src' / 'words.js').exists():
        wjs = (ROOT / 'src' / 'words.js').read_text(encoding='utf-8')
        w_list = re.findall(r"\[\s*['\"]([^'\"]+)['\"]\s*,", wjs) or re.findall(r"word\s*:\s*['\"]([^'\"]+)['\"]", wjs)
        words_txt = ' '.join(w.lstrip('\ufeff') for w in w_list)

    # Ekstrak chapters dari scenes
    scene_matches = re.findall(r"id\s*:\s*['\"]([^'\"]+)['\"].*?start\s*:\s*([\d.]+).*?(?:headline\s*:\s*['\"]([^'\"]*)['\"])?", ep_js, re.S)
    chapters_md = []
    for sid, st, hl in scene_matches:
        label = hl.strip() if hl and hl.strip() else sid.replace('_', ' ').title()
        chapters_md.append(f'- `{fmt_ts(float(st))}` — {label}')
    if not chapters_md:
        chapters_md = ['- `00:00` — Hook Relatable', f'- `{fmt_ts(dur * 0.35)}` — Fakta Sains / Riset', f'- `{fmt_ts(dur * 0.78)}` — Kesimpulan & Loop']

    hashtags = ' '.join(f'#{t.lstrip("#")}' for t in tags[:8])
    aspect_note = 'vertical 9:16 portrait (1080x1920)' if fmt == '9x16' else 'widescreen 16:9 YouTube thumbnail (1280x720)'

    md = f"""# 🚀 PAKET PUBLIKASI CHATGPT — {title}

> **Instruksi ke ChatGPT (Langsung Eksekusi!):**
> Kamu adalah Social Media Strategist & Visual Art Director profesional untuk konten video pendek viral bergaya **Cozy 16-Bit Lo-Fi Anime Pixel Art** ({niche}).
> Berdasarkan data episode di bawah ini, **eksekusi semua langkah berikut secara berurutan dalam satu respons (dan langsung generate gambar thumbnailnya!)**:
> 1. Buatkan **3 variasi Caption Instagram Reels / TikTok / YouTube Shorts** (Hook kuat 1 baris, storytelling singkat relatable, CTA komentar/share, + hashtag relevan).
> 2. Buatkan **Judul, Deskripsi, Chapters, & Tags SEO YouTube**.
> 3. Langsung **generate 1 gambar thumbnail utama** menggunakan **Prompt Thumbnail #1** di bawah ini (atau tanyakan variasi mana jika ingin ganti).

---

## 📌 Ringkasan Episode
- **Judul**: {title}
- **Kreator**: {handle}
- **Gaya Visual**: Cozy 16-Bit Anime Pixel Art (`nevan-pixel-story`)
- **Format & Durasi**: `{fmt}` · `{dur:.1f} detik`
- **Topik**: {topic}
- **CTA Utama**: {cta}
- **Transkrip VO**:
  > {words_txt or '(Lihat naskah-elevenlabs-v4.txt di folder episode)'}

---

## 📱 Draft Caption Reels / TikTok / Shorts (Siap Poles ChatGPT)
**Hook:** {title} 😭📱
**Isi:** Bukan lebay, ternyata secara psikologi otak kita emang paling nggak tahan sama ketidakpastian — bahkan lebih bikin stres daripada kabar buruk langsung!
**CTA:** {cta}
**Hashtags:** {hashtags} #nevanmotion #animasipixel

---

## ▶️ Draft Deskripsi & Chapters YouTube
**Judul Rekomendasi:** {title} | Fakta Psikologi Singkat (Animasi Pixel 16-Bit)
**Chapters:**
{chr(10).join(chapters_md)}

**Tag SEO:** {', '.join(tags)}, fakta psikologi, eksperimen psikologi, animasi pixel art, {handle.lstrip('@')}

---

## 🎨 3 Prompt Generate Gambar Thumbnail di ChatGPT (16-Bit Cozy Anime Pixel Art)

### Prompt Thumbnail #1 — Close-Up Reaksi Kaget + Glow Layar HP (Rekomendasi Utama!)
```text
Create a high-craft cozy 16-bit Japanese anime pixel art illustration ({aspect_note}) inspired by retro indie narrative games and lo-fi twilight storytelling. A relatable young woman with a short black bob haircut wearing a soft lavender pastel hoodie lies on a cozy bed in a dim midnight indigo bedroom, holding up a glowing smartphone that casts bright cyan light across her wide shocked expressive pixel eyes and a chunky pixel sweat drop near her temple. Crisp authentic pixel grid with clean dark purple-black outlines, rich nostalgic shading, warm ambient twilight colors, NO blurry gradients, NO messy AI text. Leave clean dark space at the top for a retro pixel clock/notification overlay.
```

### Prompt Thumbnail #2 — Adegan Eksperimen Lab Retro Pixel (Curiosity Hook!)
```text
Create a cozy 16-bit Japanese anime pixel art scene ({aspect_note}) inside a dimly lit retro psychology laboratory. In the foreground, a calm older man in a sage green sweater sits next to an anxious young woman with short black bob hair in a lavender hoodie who is trembling nervously under a glowing red hanging ceiling lamp and a cool white lamp. Behind them are vintage glowing teal CRT waveform monitors, tangled wires, and lab shelves. Crisp authentic pixel art, expressive faces, moody twilight palette, high contrast, NO text in the image.
```

### Prompt Thumbnail #3 — Minimalist Late-Night Overthinking Glow (Aesthetic Lo-Fi!)
```text
Create a cozy 16-bit lo-fi anime pixel art illustration ({aspect_note}) of a tired young woman with short black bob hair in a lavender hoodie sitting upright in bed at midnight, staring deadpan at the bright cyan glow of her smartphone in her hands. Soft moonlit bedroom window with purple curtains in the background, cozy rumpled blanket, subtle floating pixel dust motes, crisp dark pixel outlines, moody nostalgic aesthetic, NO embedded text.
```
"""

    out_path = ROOT / 'out' / 'publikasi-chatgpt.md'
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(md.strip() + '\n', encoding='utf-8')
    print(f'[Nevan Pixel Story Publish Kit] Tersimpan -> {out_path}')


if __name__ == '__main__':
    main()
