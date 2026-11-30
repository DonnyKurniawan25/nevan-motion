"""============================================================================
NEVAN MOTION 3D v3.3 PIPELINE — publish_kit.py
Otomatis menghasilkan paket publikasi lengkap siap lampir ke ChatGPT:
  out/publikasi-chatgpt.md
Berisi:
  - Instruksi eksekusi otomatis untuk ChatGPT (caption + langsung generate gambar)
  - Caption Instagram Reels, TikTok, Threads/X, Pinned Comment, & Template DM CTA
  - Judul, Deskripsi, Chapters/Timestamps otomatis, & SEO Tags YouTube / Shorts
  - 3 Prompt Generate Image Thumbnail/Cover (Vertikal 9:16 aman crop 4:5,
    YouTube 16:9, & Minimalis Editorial) yang 100% menyesuaikan topik & mode video!
Opsional: tambahkan src/publish.json untuk kustomisasi hook, badge cover, atau hashtag.
Pakai:
  python pipeline/publish_kit.py [--cta "MAU"] [--out publikasi-chatgpt.md]
============================================================================"""
import argparse
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

STOPWORDS_ID = {
    'yang', 'dan', 'di', 'ke', 'dari', 'ini', 'itu', 'untuk', 'dengan', 'atau', 'pada',
    'adalah', 'juga', 'bisa', 'kamu', 'aku', 'saya', 'kita', 'mereka', 'ada', 'sudah',
    'belum', 'akan', 'kalau', 'biar', 'agar', 'jadi', 'buat', 'cara', 'pake', 'pakai',
    'langsung', 'aja', 'saja', 'deh', 'banget', 'gak', 'tidak', 'tanpa', 'terus', 'lalu',
    'cuma', 'modal', 'satu', 'dulu', 'sama', 'sekali', 'habis', 'tinggal', 'lagi', 'lebih',
    'sini', 'sampai', 'kayak', 'gini', 'gitu', 'nya', 'dalam', 'oleh', 'tadi', 'bawah',
}


def fmt_mmss(sec: float) -> str:
    s = max(0, int(round(float(sec))))
    m, r = divmod(s, 60)
    return f'{m:02d}:{r:02d}'


def load_episode_metadata(root: Path) -> dict:
    """Evaluasi src/config.js, src/episode.js, dan src/words.js via Node.js agar akurat 100%."""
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
const out = {
  config: sandbox.window.EPISODE_CONFIG || {},
  episode: sandbox.window.EPISODE_DATA || { scenes: [] },
  voDuration: sandbox.window.VO_DURATION || 0,
  words: Array.isArray(sandbox.window.WORDS) ? sandbox.window.WORDS : [],
};
console.log(JSON.stringify(out));
"""
    try:
        res = subprocess.run(
            ['node', '-e', node_code, str(root)],
            capture_output=True,
            text=True,
            encoding='utf-8',
            check=True,
        )
        return json.loads(res.stdout)
    except Exception:
        return {'config': {}, 'episode': {'scenes': []}, 'voDuration': 0, 'words': []}


def detect_cta_keyword(scenes: list, transcript: str, cli_cta: str, custom: dict) -> str:
    if cli_cta:
        return cli_cta.strip()
    if custom.get('ctaKeyword'):
        return str(custom['ctaKeyword']).strip()
    for sc in scenes:
        ui = sc.get('ui') or {}
        if ui.get('type') == 'ctaFloatingCard':
            cta_txt = str(ui.get('ctaText') or '')
            m = re.search(r'"([^"]+)"', cta_txt)
            if m:
                return m.group(1).strip()
            if cta_txt:
                return cta_txt.strip()
    m = re.search(r'komen\s+(?:kata\s+)?["“]?([A-Za-z0-9_-]{2,20})["”]?', transcript, re.I)
    if m:
        return m.group(1).upper()
    return 'MAU'


def extract_chapters(scenes: list) -> list:
    chapters = []
    for idx, sc in enumerate(scenes):
        st = float(sc.get('start') or 0)
        hl = sc.get('headline') or {}
        label = (
            sc.get('stepPill')
            or (f"{hl.get('title', '')} {hl.get('accent', '')}".strip())
            or sc.get('id')
            or f'Bagian {idx + 1}'
        )
        label = re.sub(r'\s+', ' ', label).strip()
        chapters.append((fmt_mmss(st), label))
    return chapters


def extract_key_points(scenes: list) -> list:
    pts = []
    for sc in scenes:
        hl = sc.get('headline') or {}
        pill = sc.get('stepPill') or ''
        title_line = f"{hl.get('title', '')} {hl.get('accent', '')}".strip()
        sub = hl.get('sub') or ''
        if pill and any(k in pill for k in ('Langkah', 'Terakhir', 'Step', 'Cara', 'Tips')):
            line = f"{pill} — {sub or title_line}" if (sub or title_line) else pill
            pts.append(line.strip())
    if not pts:
        for _, lbl in extract_chapters(scenes)[:5]:
            pts.append(lbl)
    return pts


def extract_first_sentence(transcript: str, fallback: str) -> str:
    parts = re.split(r'(?<=[.!?])\s+', transcript.strip())
    first = parts[0].strip() if parts and parts[0].strip() else fallback
    return first[:190]


def extract_topic_keywords(title: str, scenes: list, transcript: str) -> list:
    pool = [title]
    for sc in scenes:
        hl = sc.get('headline') or {}
        pool.extend([sc.get('stepPill') or '', hl.get('title') or '', hl.get('accent') or ''])
    pool.append(transcript[:600])
    raw_text = ' '.join(pool)
    tokens = re.findall(r'[A-Za-z0-9]{2,}', raw_text)
    freq = {}
    order = []
    for tok in tokens:
        low = tok.lower()
        if low in STOPWORDS_ID or low.isdigit():
            continue
        if low not in freq:
            order.append(tok)
            freq[low] = 0
        freq[low] += 1
    ranked = sorted(order, key=lambda w: (-freq[w.lower()], order.index(w)))
    return ranked[:10]


def short_cover_headline(title: str, custom: dict) -> tuple:
    if custom.get('coverTop') and custom.get('coverBot'):
        return (str(custom['coverTop']).upper(), str(custom['coverBot']).upper())
    t_low = title.lower()
    if 'blender' in t_low and 'after effects' in t_low:
        return ('VIDEO 3D OTOMATIS', 'TANPA BLENDER & AE!')
    clean = re.sub(r'^(cara\s+bikin|cara\s+membuat|tutorial)\s+', '', title, flags=re.I)
    words = [w for w in re.split(r'\s+', re.sub(r'[^\w\s&+-]', '', clean)) if w]
    top = ' '.join(words[:3]).upper() or 'EXPLAINER 3D AI'
    bot = ' '.join(words[3:6]).upper() or 'OTOMATIS & PRAKTIS!'
    return (top, bot)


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

    title = str(cfg.get('title') or 'Video Motion Graphic 3D AI').strip()
    mode = str(cfg.get('mode') or 'character').strip()
    fmt = str(cfg.get('format') or '9x16').strip()
    fps = int(cfg.get('fps') or 60)
    brand = cfg.get('brand') or {}
    handle = str(brand.get('handle') or '@nevanmotion').strip()

    last_end = max(
        [float(s.get('end') or 0) for s in scenes]
        + [float(meta.get('voDuration') or 0), float(ep.get('duration') or 0), 1.0]
    )
    dur_str = fmt_mmss(last_end)

    cap_path = root / 'naskah-caption.txt'
    if cap_path.exists():
        transcript = cap_path.read_text(encoding='utf-8').strip()
    elif words:
        transcript = ' '.join(str(w[0]) for w in words if w).strip()
    else:
        transcript = '(Naskah VO belum tersedia)'

    cta_kw = detect_cta_keyword(scenes, transcript, cta_override, custom)
    chapters = extract_chapters(scenes)
    key_points = extract_key_points(scenes)
    keywords = extract_topic_keywords(title, scenes, transcript)
    first_sent = extract_first_sentence(transcript, title)
    cover_top, cover_bot = short_cover_headline(title, custom)
    pill_top = str(custom.get('pillTop') or (scenes[0].get('headline', {}).get('eyebrow') if scenes else '') or 'TUTORIAL 3D MOTION AI').upper()
    pill_bot = str(custom.get('pillBot') or f'{fps} FPS • AUTO-SYNC VO').upper()

    # Ekstrak elemen visual nyata dari episode agar prompt thumbnail super relevan
    visual_badges = []
    rejected_items = []
    for sc in scenes:
        ui = sc.get('ui') or {}
        ut = ui.get('type')
        if ut == 'rejectionCards':
            for c in (ui.get('cards') or [])[:2]:
                if c.get('label'):
                    rejected_items.append(str(c['label']))
                    visual_badges.append(f"'{c['label']}' card crossed out with red X badge")
            hb = ui.get('heroBadge') or {}
            if hb.get('title'):
                visual_badges.append(f"glowing hero pill '{hb['title']}'")
        elif ut == 'workflowDiagram':
            visual_badges.append('connected 4-node glowing cyan-to-emerald 3D workflow pipeline')
        elif ut == 'installerWidget':
            for g in (ui.get('rightGroups') or [])[:1]:
                for it in (g.get('items') or [])[:2]:
                    if it.get('label'):
                        visual_badges.append(f"selector pill '{it['label']}'")
        elif ut == 'darkGlassAudioPanel':
            visual_badges.append('glowing yellow-green voice waveform equalizer bar')
        elif ut == 'renderDashboardWidget':
            visual_badges.append(f"green success card '{ui.get('resultLabel') or 'MP4 60 FPS'}'")

    visual_elements_en = ', '.join(list(dict.fromkeys(visual_badges))[:4]) or 'floating frosted macOS glass UI cards, glowing 3D workflow arrows, 60fps MP4 badge'
    rejected_line = (
        f'  Small red-crossed mini badges beneath text: "{rejected_items[0]} ✕" and "{rejected_items[1]} ✕"'
        if len(rejected_items) >= 2 else
        '  Small glowing accent pill beneath text: "OTOMATIS • CEPAT • PEMULA BISA"'
    )

    is_motion_only = (mode == 'motion-only')
    mode_label = 'Pure 3D Motion Graphic (Tanpa Karakter)' if is_motion_only else '3D Voxel Chibi Presenter + Motion Graphic UI'
    style_subject_vert = (
        f"Ultra-crisp modern 3D SaaS & motion graphic explainer cover art (NO human or mascot character), "
        f"featuring a clean focal cluster of floating frosted-glass macOS UI cards ({visual_elements_en}), "
        f"subtle glossy floating 3D geometric orbs and glass rings in soft depth of field, "
        f"clean warm-bright modern 3D studio backdrop with crisp rim lighting, Apple/Linear keynote aesthetic"
        if is_motion_only else
        f"Ultra-crisp 3D motion graphic explainer cover art featuring a cheerful youthful stylized 3D Voxel Chibi "
        f"creator in a navy blue hoodie (clean youthful face, expressive bright eyes, enthusiastic gesture) surrounded by "
        f"floating frosted-glass macOS UI cards ({visual_elements_en}), bright modern 3D studio lighting, Pixar/Nintendo toy-matte finish"
    )
    style_subject_yt = (
        f"High-CTR YouTube 16:9 tech explainer thumbnail (NO human or mascot character). Right side features a dramatic "
        f"3D isometric focal cluster of floating glossy glassmorphic macOS UI cards ({visual_elements_en}), "
        f"dark-navy-to-deep-indigo studio gradient background with crisp cyan/gold rim lighting "
        f"and subtle 3D depth of field. Left side has clean dark negative space dedicated for giant bold typography"
        if is_motion_only else
        f"High-CTR YouTube 16:9 tech explainer thumbnail. Right side features an expressive youthful 3D Voxel Chibi "
        f"character in a navy hoodie looking excited while pointing toward floating frosted-glass UI cards ({visual_elements_en}). "
        f"Left side has clean contrasting space dedicated for giant bold typography. Crisp studio lighting, sharp focus"
    )

    # Hashtags & Tags dinamis
    if isinstance(custom.get('hashtags'), list) and custom['hashtags']:
        ig_hashtags = ' '.join(f"#{re.sub(r'^#', '', h)}" for h in custom['hashtags'])
        tt_hashtags = ' '.join(f"#{re.sub(r'^#', '', h).lower()}" for h in custom['hashtags'][:8])
    else:
        base_tags = ['TutorialAI', 'MotionGraphic3D', 'KontenKreatorAI', 'AIIndonesia', 'TipsKonten', 'ReelsEdukasi']
        dyn_tags = [re.sub(r'[^A-Za-z0-9]', '', k) for k in keywords[:5] if len(k) >= 3]
        merged = list(dict.fromkeys(dyn_tags + base_tags))[:11]
        ig_hashtags = ' '.join(f'#{t}' for t in merged)
        tt_hashtags = ' '.join(f'#{t.lower()}' for t in merged[:8])

    if isinstance(custom.get('tags'), list) and custom['tags']:
        yt_tags = ', '.join(str(t) for t in custom['tags'])
    else:
        yt_tag_list = [title.lower(), 'tutorial ai indonesia', 'motion graphic 3d', 'video explainer ai', 'konten kreator ai']
        yt_tag_list.extend(k.lower() for k in keywords[:8])
        yt_tags = ', '.join(dict.fromkeys(yt_tag_list))

    chapters_md = '\n'.join(f'{ts} {lbl}' for ts, lbl in chapters) if chapters else '00:00 Pembukaan'
    points_md = '\n'.join(f'{i + 1}. {pt}' for i, pt in enumerate(key_points))
    bullets_ig = '\n'.join(f'✅ {pt}' for pt in key_points[:5])
    yt_titles = custom.get('youtubeTitles') or [
        title if len(title) <= 68 else f"{title[:65].rstrip()}...",
        f"{cover_top.title()} — {cover_bot.title()} (Tutorial Pemula)",
        f"Alur Lengkap {title[:48].strip()} ({fps} FPS)",
    ]
    yt_titles_md = '\n'.join(f'{i + 1}. **{t}**' for i, t in enumerate(yt_titles[:3]))

    hooks = custom.get('hooks') or [
        first_sent,
        f"Ternyata begini cara simpel {title.lower()} — pemula pun bisa langsung ikutin! ⚡",
        f"Gak perlu ribet lagi! Ini panduan langkah demi langkah {title.lower()} sampai jadi siap upload. 🚀",
    ]
    hooks_md = '\n'.join(f'{i + 1}. *{h}*' for i, h in enumerate(hooks[:3]))

    extra_notes = f"\n- **Catatan Khusus Kreator:** {custom['notes']}" if custom.get('notes') else ''

    md = f"""# 📦 PAKET PUBLIKASI LENGKAP — SIAP LAMPIR KE CHATGPT

> **Cara Pakai Super Cepat:** Lampirkan file `publikasi-chatgpt.md` ini ke ChatGPT lalu ketik:
> **`Eksekusi semua instruksi di file ini sekarang!`**

---

## 🤖 INSTRUKSI EKSEKUSI OTOMATIS UNTUK CHATGPT

Halo ChatGPT! File ini adalah paket publikasi lengkap hasil produksi video dari skill **Nevan Motion 3D**. Tolong eksekusi **SEMUA tahapan berikut secara langsung dalam 1 respon berurutan**:

1. **TAHAP 1 — Finalisasi Semua Caption Publikasi (Bahasa Indonesia lisan santai, persuasif, siap copy-paste):**
   - **Instagram Reels:** Sajikan 3 opsi *hook* kalimat pertama, 1 caption utama terbaik yang mengalir natural + CTA komentar **`"{cta_kw}"`**, hashtag terkurasi (10–12 buah), *pinned comment*, dan template balasan DM otomatis.
   - **TikTok:** Sajikan caption pendek punchy + keyword SEO TikTok + 6–8 hashtag terarah.
   - **YouTube & YouTube Shorts:** Sajikan 3 opsi judul CTR tinggi (maks. 65 karakter), 1 deskripsi lengkap siap tempel (**wajib pertahankan Timestamps/Chapters asli** di bawah), dan daftar **SEO Tags** dipisah koma.
   - **Threads / X:** Sajikan 1 post singkat pemantik diskusi.
2. **TAHAP 2 — LANGSUNG GENERATE GAMBAR THUMBNAIL & COVER (WAJIB PANGGIL TOOL IMAGE GENERATION!):**
   - Setelah menulis seluruh caption, **langsung generate 2 gambar** menggunakan tool Image Generation kamu memakai **Prompt A (Cover Vertikal `9:16` / `2:3` untuk IG Reels, TikTok, Shorts)** dan **Prompt B (Thumbnail Horizontal `16:9` untuk YouTube)** di Bagian 4 di bawah!
   - **Aturan Wajib Gambar:** Teks Bahasa Indonesia di gambar harus **100% akurat tanpa typo**, ukuran huruf besar & kontras tajam agar terbaca jelas di layar HP, dan teks Cover Vertikal wajib berada di **zona aman tengah `4:5`** supaya tidak terpotong di grid profil Instagram.
   - Setelah kedua gambar selesai dibuat, tanyakan singkat apakah user juga ingin dibuatkan **Prompt C (Alternatif Cover Minimalis Bersih)** atau revisi warna/teks.

---

## 📌 1. DATA ASLI EPISODE (OTOMATIS DARI ENGINE)

- **Judul Episode:** {title}
- **Kreator / Handle:** `{handle}`
- **Mode Visual Video:** `{mode}` — {mode_label}
- **Format & Kualitas:** `{fmt}` @ `{fps} fps` (Durasi `{dur_str}`)
- **Kata Kunci CTA Utama:** **`{cta_kw}`**{extra_notes}

### Poin Utama Pembahasan
{points_md}

### Timestamps / Chapters Akurat (Sinkron Video Final)
```text
{chapters_md}
```

### Transkrip VO Asli (Konteks Penuh untuk ChatGPT)
> {transcript.replace(chr(10), chr(10) + '> ')}

---

## 📱 2. DRAFT CAPTION SOSIAL MEDIA (SIAP COPY-PASTE / POLES DI CHATGPT)

### A. Instagram Reels
**3 Opsi Hook Kalimat Pertama:**
{hooks_md}

**Draft Caption Utama IG Reels:**
```text
{first_sent} 🤯✨

Ini alur lengkapnya, santai & gampang banget diikuti pemula:
{bullets_ig}

Semua animasi 3D, transisi, kartu interaktif, sampai caption karaoke otomatis sinkron mengikuti suara VO — langsung jadi video MP4 {fps} FPS siap upload! 🎬

👇 Mau cobain juga?
Komen kata "{cta_kw}" di bawah ya, nanti langsung aku bagikan!
Jangan lupa SAVE biar gak hilang & SHARE ke teman kamu yang butuh! 🙌

{ig_hashtags}
```

**Komentar Tersemat (Pinned Comment):**
```text
Mau dapetin akses & panduannya? 👇 Langsung komen "{cta_kw}" di sini ya, nanti aku kirim! 🚀
```

**Template Balasan DM Otomatis (untuk yang komen `"{cta_kw}"`):**
```text
Halo! Makasih ya sudah komen "{cta_kw}" 🙌
Ini link & panduan lengkapnya sesuai video barusan:
👉 [TEMPEL LINK SKILL / FILE / NOTION KAMU DI SINI]

Kalau ada pertanyaan pas coba atau mau request topik video berikutnya, balas chat ini aja ya! 🚀
```

---

### B. TikTok
```text
{title} 🤯 Cukup ikutin langkah simpel ini, semua visual motion graphic 3D & caption karaoke langsung jadi otomatis!

Mau coba juga? Komen "{cta_kw}" di bawah + SAVE video ini biar gak hilang! 👇✨

{tt_hashtags}
```

---

### C. Threads / X
```text
{first_sent}

Sekarang prosesnya jauh lebih simpel & otomatis sampai jadi video 3D {fps}fps siap upload. Mau coba alurnya? Reply "{cta_kw}" nanti aku bagikan 👇
```

---

## ▶️ 3. PAKET PUBLIKASI YOUTUBE & YOUTUBE SHORTS

### 3 Opsi Judul YouTube (CTR Tinggi)
{yt_titles_md}

### Deskripsi YouTube Siap Tempel
```text
{first_sent}

Di video ini ({handle}), aku jelasin santai langkah demi langkah: {title} — mulai dari persiapan awal sampai render otomatis video MP4 {fps} FPS siap upload!

👇 MAU COBA JUGA?
Tulis komentar "{cta_kw}" di bawah ya, nanti langsung aku bagikan!

⏱️ CHAPTERS / TIMESTAMPS:
{chapters_md}

🔔 Subscribe & nyalakan lonceng biar gak ketinggalan tutorial & update berikutnya!

{ig_hashtags} #Shorts
```

### SEO Tags YouTube (Copy-Paste ke YouTube Studio)
```text
{yt_tags}
```

---

## 🎨 4. PROMPT GENERATE GAMBAR THUMBNAIL & COVER (SIAP EKSEKUSI CHATGPT)

> **Catatan untuk ChatGPT:** Langsung jalankan tool **Image Generation** menggunakan prompt berikut. Pertahankan persis teks Bahasa Indonesia di dalam tanda kutip agar bebas typo!

### Prompt A — Cover Vertikal `9:16` / `2:3` (IG Reels, TikTok & YouTube Shorts — Aman Crop Grid `4:5`)
```text
Create a vertical 9:16 (or 2:3) viral social media cover image for Instagram Reels, TikTok, and YouTube Shorts.
Visual style: {style_subject_vert}.
Composition & Safe Zone: Keep ALL text and the main 3D focal cluster strictly centered inside the middle 4:5 safe zone (leaving clean breathing room at the top 15% and bottom 20% so nothing gets cropped in Instagram's profile grid).
Typography (ultra-sharp, zero spelling mistakes, bold modern geometric sans-serif font, strong contrast with subtle 3D drop shadow):
- Small glowing pill badge above title: "{pill_top}"
- Giant bold 2-line Indonesian headline centered cleanly:
  Line 1 (crisp high-contrast white or deep navy depending on backdrop): "{cover_top}"
  Line 2 (vibrant glowing yellow #FACC15 badge with bold dark text): "{cover_bot}"
- Small clean accent pill at lower center: "{pill_bot}"
Lighting & Quality: Clean studio softbox lighting, crisp shadows, high contrast, vibrant cyan (#38BDF8), electric blue (#2563EB), emerald (#10B981), and yellow (#FACC15) accents. No blurry text, no watermark, no messy clutter, ultra-clean commercial motion design look.
```

### Prompt B — Thumbnail Horizontal `16:9` (YouTube High-CTR Thumbnail)
```text
Create a horizontal 16:9 high-CTR YouTube thumbnail designed for maximum readability even on small mobile screens.
Visual style: {style_subject_yt}.
Layout:
- LEFT SIDE (48% width): Giant bold stacked Indonesian headline with ultra-high contrast:
  Top small cyan pill: "{pill_top}"
  Line 1 (huge crisp white bold sans-serif): "{cover_top}"
  Line 2 (huge vibrant yellow #FACC15 bold sans-serif with subtle dark outline): "{cover_bot}"
{rejected_line}
- RIGHT SIDE (52% width): Crisp floating 3D angled glassmorphic macOS UI window showing glowing workflow nodes, active status badges, and a bright green "{fps} FPS MP4 ✓" completion card.
Lighting & Finish: Dramatic cinematic rim light, sharp depth of field, vibrant blue/cyan/yellow color contrast, clean negative space, zero garbled small text, no watermark, magazine-grade 3D motion graphic art.
```

### Prompt C — Alternatif Cover Minimalis Editorial `9:16` (Gaya Bersih Viral IG Feed)
```text
Create a minimalist, ultra-clean vertical 9:16 editorial Instagram Reels cover with a bright off-white studio background (#F8FAFC) and subtle soft-grid texture.
Center 4:5 safe area composition:
- Top bold rounded black pill: "{pill_top}"
- Giant ultra-bold deep navy (#0F172A) headline: "{cover_top}"
- Highlighted electric yellow (#FDE047) marker-style pill underneath: "{cover_bot}"
- Below the text, one sleek floating 3D angled macOS glass window with glowing cyan/emerald icons, animated workflow arrows, a subtle 3D cursor clicking a green "{fps} FPS MP4 ✓" button, and soft realistic studio drop shadow on the light backdrop.
No clutter, no tiny unreadable text, crisp modern Apple-style presentation, ultra-high readability on Instagram profile grid.
```

---

## ✅ 5. CHECKLIST CEPAT SEBELUM UPLOAD

- [ ] Upload video final (`out/*.mp4`) dengan opsi kualitas tertinggi (*Upload at highest quality*).
- [ ] Pasang **Cover Vertikal (Prompt A atau C)** dan cek pratinjau *Profile Grid* (`4:5`) agar teks tidak terpotong.
- [ ] Tempel caption + langsung pin **Komentar Tersemat** ajakan komen `"{cta_kw}"`.
- [ ] Aktifkan balasan cepat / Auto-DM untuk audiens yang komen `"{cta_kw}"`.
- [ ] Untuk YouTube / Shorts, tempel Judul + Deskripsi dengan **Chapters** + **SEO Tags** dan pasang **Thumbnail 16:9 (Prompt B)**.
"""
    return md.strip() + '\n'


def main():
    ap = argparse.ArgumentParser(description='Buat file publikasi-chatgpt.md siap lampir ke ChatGPT.')
    ap.add_argument('--cta', default='', help='Override kata kunci CTA (mis. MAU, SKILL, LINK)')
    ap.add_argument('--out', default='publikasi-chatgpt.md', help='Nama file output di folder out/')
    args = ap.parse_args()

    meta = load_episode_metadata(ROOT)
    md = build_publish_markdown(meta, ROOT, cta_override=args.cta)

    out_dir = ROOT / 'out'
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / args.out
    out_path.write_text(md, encoding='utf-8')
    print(f'[Nevan Motion 3D Publish] LULUS -> {out_path}')


if __name__ == '__main__':
    main()
