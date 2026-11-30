# Panduan Paket Publikasi ChatGPT (`out/publikasi-chatgpt.md`)

Mulai **Nevan Motion 3D v3.3**, setiap episode otomatis menghasilkan file publikasi siap lampir ke ChatGPT:
```
<folder-episode>/out/publikasi-chatgpt.md
```

## Cara Pakai di ChatGPT
1. Buka ChatGPT (model yang mendukung Image Generation / GPT Image).
2. Lampirkan (upload) file `<folder-episode>/out/publikasi-chatgpt.md`.
3. Ketik singkat: **`Eksekusi semua instruksi di file ini sekarang!`**
4. ChatGPT akan langsung:
   - Memoles dan menyajikan caption siap tempel untuk **Instagram Reels**, **TikTok**, **YouTube / Shorts** (Judul + Deskripsi + Chapters akurat + SEO Tags), **Threads/X**, *Pinned Comment*, dan template balasan DM CTA.
   - **Langsung men-generate gambar thumbnail/cover** memakai Prompt A (Cover Vertikal `9:16` aman crop `4:5`) dan Prompt B (Thumbnail YouTube `16:9`), lalu menawarkan Prompt C (Minimalis Editorial) bila diperlukan.

## Kustomisasi Opsional (`src/publish.json`)
Sebelum menjalankan `publish_kit.py` atau `build_all.py`, kamu (atau agent) dapat menambahkan file opsional `<folder-episode>/src/publish.json` untuk menyuntikkan teks cover, hashtag, judul YouTube, dan hook yang 100% spesifik topik episode:

```json
{
  "ctaKeyword": "MAU",
  "pillTop": "GOOGLE ANTIGRAVITY • 1 SKILL AI",
  "coverTop": "VIDEO 3D OTOMATIS",
  "coverBot": "TANPA BLENDER & AE!",
  "pillBot": "60 FPS • AUTO-SYNC ELEVENLABS",
  "hooks": [
    "Hook pembuka 1...",
    "Hook pembuka 2...",
    "Hook pembuka 3..."
  ],
  "youtubeTitles": [
    "Judul YouTube 1",
    "Judul YouTube 2",
    "Judul YouTube 3"
  ],
  "hashtags": ["Video3DAI", "MotionGraphicAI", "GoogleAntigravity", "ElevenLabs", "TutorialAI"],
  "tags": ["cara bikin video 3d pakai ai", "motion graphic ai otomatis", "google antigravity"],
  "notes": "Tekankan bahwa skill ini punya 2 mode: Karakter 3D & Pure Motion Graphic."
}
```

## Perintah Manual (Kapan Saja Tanpa Render Ulang)
```bash
python .agents/skills/nevan-motion-3d/scripts/generate_publish_kit.py <folder-episode>
```
Atau dari dalam folder episode:
```bash
python pipeline/publish_kit.py --cta "MAU"
```
