"""============================================================================
NEVAN BIZ 3D PIPELINE — publish_kit.py
Otomatis menghasilkan out/publikasi-chatgpt.md (Siap dilampirkan ke ChatGPT
untuk mengeksekusi caption sosmed, deskripsi YouTube + chapters, dan 3 prompt
generate thumbnail bergaya 3D Miniature Clay-Toy Business Diorama).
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
    dur = 45.0
    if cues_p.exists():
        dur = float(json.loads(cues_p.read_text(encoding='utf-8')).get('duration', 45.0))

    title = read_js_field(cfg_js, 'title', 'Simulasi Bisnis 3D')
    handle = read_js_field(cfg_js, 'handle', '@nevanmotion')
    fmt = read_js_field(cfg_js, 'format', '9x16')
    topic = read_js_field(cfg_js, 'topic', title)
    niche = read_js_field(cfg_js, 'niche', 'Bisnis, UMKM & Simulasi Keuangan 3D')
    cta = read_js_field(cfg_js, 'cta', 'Menurutmu bisnis ini layak dicoba di kotamu? Tulis di komentar!')
    tags = read_js_array(cfg_js, 'tags') or ['simulasibisnis', 'bisniskosan', 'umkm', 'keuangan', 'edukasibisnis']

    words_txt = ''
    if (ROOT / 'src' / 'words.js').exists():
        wjs = (ROOT / 'src' / 'words.js').read_text(encoding='utf-8')
        w_list = re.findall(r"\[\s*['\"]([^'\"]+)['\"]\s*,", wjs) or re.findall(r"word\s*:\s*['\"]([^'\"]+)['\"]", wjs)
        words_txt = ' '.join(w.lstrip('\ufeff') for w in w_list)

    scene_matches = re.findall(r"id\s*:\s*['\"]([^'\"]+)['\"].*?start\s*:\s*([\d.]+)", ep_js, re.S)
    chapters_md = [f'- `{fmt_ts(float(st))}` — {sid.replace("_", " ").title()}' for sid, st in scene_matches]
    if not chapters_md:
        chapters_md = ['- `00:00` — Setup Bisnis', f'- `{fmt_ts(dur * 0.45)}` — Upgrade & Ekspansi', f'- `{fmt_ts(dur * 0.72)}` — Hitungan Omzet & Laba Bersih']

    hashtags = ' '.join(f'#{t.lstrip("#")}' for t in tags[:8])
    aspect_note = 'vertical 9:16 portrait (1080x1920)' if fmt == '9x16' else 'widescreen 16:9 YouTube thumbnail (1280x720)'

    md = f"""# 🚀 PAKET PUBLIKASI CHATGPT — {title}

> **Instruksi ke ChatGPT (Langsung Eksekusi!):**
> Kamu adalah Social Media Strategist & 3D Creative Director profesional untuk channel edukasi bisnis & simulasi UMKM bergaya **3D Miniature Clay-Toy Diorama** ({niche}).
> Berdasarkan data episode di bawah ini, **eksekusi semua langkah berikut dalam satu respons (dan langsung generate gambar thumbnail-nya!)**:
> 1. Buat **3 variasi Caption Instagram Reels / TikTok / YouTube Shorts** (Hook angka/simulasi kuat 1 baris, rangkuman hitungan bisnis yang bikin penonton save video, CTA diskusi, + hashtag).
> 2. Buat **Judul, Deskripsi, Chapters, & Tags SEO YouTube**.
> 3. Langsung **generate 1 gambar thumbnail utama** menggunakan **Prompt Thumbnail #1** di bawah ini.

---

## 📌 Ringkasan Episode
- **Judul**: {title}
- **Kreator**: {handle}
- **Gaya Visual**: Real-Time 3D Miniature Clay-Toy Business Diorama + Financial Studio (`nevan-biz-3d`)
- **Format & Durasi**: `{fmt}` · `{dur:.1f} detik`
- **Topik**: {topic}
- **CTA Utama**: {cta}
- **Transkrip VO**:
  > {words_txt or '(Lihat naskah-elevenlabs-v4.txt di folder episode)'}

---

## 📱 Draft Caption Reels / TikTok / Shorts (Siap Poles ChatGPT)
**Hook:** Begini hitung-hitungan real **{title}** — dari modal, upgrade, sampai balik modal! 🏠💰
**Isi:** Bukan cuma lihat omzet kotor di awal, simulasi 3D ini bedah tuntas potongan biaya operasional bulanan sampai ketemu strategi biar arus kas tetap sehat dan aset tetap milikmu!
**CTA:** {cta}
**Hashtags:** {hashtags} #nevanmotion #animasi3d

---

## ▶️ Draft Deskripsi & Chapters YouTube
**Judul Rekomendasi:** {title} | Simulasi Bisnis & Hitungan Balik Modal (Animasi 3D)
**Chapters:**
{chr(10).join(chapters_md)}

**Tag SEO:** {', '.join(tags)}, simulasi usaha 3d, hitungan balik modal, bisnis properti, umkm indonesia, {handle.lstrip('@')}

---

## 🎨 3 Prompt Generate Gambar Thumbnail di ChatGPT (3D Miniature Clay-Toy Diorama)

### Prompt Thumbnail #1 — Diorama 3D Kos 2 Lantai + Kios Laundry Koin (Rekomendasi Utama!)
```text
Create a super clean, vibrant 3D isometric miniature clay-toy diorama render ({aspect_note}) inspired by Pixar/Blender soft matte clay miniatures. A charming 2-story white Indonesian boarding house (kos) with a terracotta roof, blue balcony railings, neat row of colorful mini scooters parked in front, lush pastel-green grass, stylized spherical trees, and a bright mint-green coin laundry kiosk next door with cute miniature washing machines and cheerful tiny smooth-clay chibi characters cheering out front. Warm bright daylight, soft studio shadows, playful miniature toy aesthetic, NO text, NO watermarks, clean bright top sky space for title cards.
```

### Prompt Thumbnail #2 — Studio 3D Pisau Memotong Balok Emas Omzet (Finance Hook!)
```text
Create a crisp minimalist 3D clay-toy studio render ({aspect_note}) on a soft warm off-white cyclorama background. On a smooth light wooden cutting board sits a chunky glossy pastel-yellow golden revenue block being cleanly sliced by a stylized 3D knife with a coral-red handle, with neatly cut slices sliding to the right to symbolize business expenses vs net profit. Soft studio lighting, clean shadows, playful tactile miniature aesthetic, NO embedded text.
```

### Prompt Thumbnail #3 — Karakter Clay Chibi di Counter Toko UMKM + Smartphone (SaaS / UMKM Hook!)
```text
Create a charming 3D smooth matte clay-toy render ({aspect_note}) inside a cozy modern laundry shop. Behind a warm wooden reception counter with neatly folded colorful pastel laundry stacks stands a super happy rounded clay-toy chibi shopkeeper wearing a backwards red baseball cap smiling warmly, with cute front-load washing machines glowing softly behind him. Soft warm studio lighting, crisp depth of field, NO embedded text.
```
"""

    out_path = ROOT / 'out' / 'publikasi-chatgpt.md'
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(md.strip() + '\n', encoding='utf-8')
    print(f'[Nevan Biz 3D Publish Kit] Tersimpan -> {out_path}')


if __name__ == '__main__':
    main()
