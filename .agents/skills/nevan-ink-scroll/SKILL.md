---
name: nevan-ink-scroll
description: Produksi video storytelling 2.5D Sumi-e Ink Wash / Gulungan Kertas Beras Antik dengan aksen Merah Vermilion (legenda Nusantara, pantangan hutan, sejarah kerajaan, kisah klasik Asia, & mitologi budaya) dengan alur VO-First ElevenLabs v4 format vertikal 9:16 (Reels/TikTok/Shorts) maupun 16:9. Mendukung aset lukisan tinta Sumi-e AI konsisten (`assets/*.jpg`) MAUPUN 3 latar Sumi-e prosedural offline, lengkap dengan tekstur kertas Xuan antik, kabut tinta mengalir, bercak tinta & daun melayang, transisi organik `inkBleed` (tinta meresap ke kertas) / `brushSweep` / `scrollPan`, HUD editorial 3-tingkat bergaya sapuan kuas kering (tag merah vermilion + banner judul tinta hitam + subjudul dinamis `beats[]`), subtitle word-pop ALL-CAPS dengan sapuan kuas merah di kata kunci, cap stempel Hanko merah + handle di bawah, audio suling bambu pentatonis + SFX kuas & gong `-14 LUFS`, render 60fps MP4, dan Paket Publikasi ChatGPT (`out/publikasi-chatgpt.md`).
---

# 🖌️ Nevan Ink Scroll v1.0 — 2.5D Sumi-e Ink Wash & Rice-Paper Scroll Studio

Skill ini memproduksi video storytelling bernilai seni tinggi bergaya **Lukisan Tinta Sumi-e di atas Kertas Beras Antik (Xuan Paper) dengan Aksen Merah Vermilion** — sempurna untuk topik **mitos & pantangan hutan Nusantara, legenda Melayu/Kalimantan/Jawa, sejarah kuno, filsafat klasik, hingga biografi tokoh legendaris** dalam format **9:16 (Reels/TikTok/Shorts)** maupun **16:9 (YouTube dokumenter)** pada **`60 FPS`** dengan audio master **`-14 LUFS`**.

---

## 🚨 ATURAN WAJIB: ALUR VO-FIRST (ELEVENLABS v4)

Untuk setiap episode nyata dari user, **WAJIB berhenti di Gerbang 1** sebelum merender video:

### FASE 1 — Riset Singkat, Scaffold Proyek, & Naskah VO ElevenLabs v4
1. **Scaffold folder episode**:
   ```bash
   python .agents/skills/nevan-ink-scroll/scripts/create_episode.py <nama-folder> --judul "<Judul>" --handle "@namakamu" --format 9x16 --fps 60
   ```
2. **Tulis naskah VO** ke `<nama-folder>/naskah-elevenlabs-v4.txt` mengikuti `references/elevenlabs-v4-guide.md` dan `references/style-blueprint.md`:
   - Bahasa Indonesia lisan yang **mengalir, puitis tapi sederhana, tenang namun bikin merinding** (kalimat pendek 6–14 kata dengan jeda bernafas alami!).
   - Struktur klasik: **Pantangan / Hook Misterius (0–6s) → Asal-Usul & Sumber Budaya (6–20s) → Puncak Kutukan / Tragedi Simbolis (20–36s) → Gema Mitos & Fakta Wilayah Lain (36–50s)**.
   - Durasi ideal: **35–60 detik** (short-form) atau **2–4 menit** (16:9 dokumenter YouTube).
3. **BERHENTI & TAMPILKAN NASKAH** kepada user! Jelaskan lokasi penyimpanan file VO ElevenLabs v4:
   - Simpan file `.mp3` / `.wav` di `<nama-folder>/audio/` (misal `audio/vo.mp3`).
   - Minta user membalas **"VO sudah siap"** setelah audio dimasukkan.

---

### FASE 2 — Sinkronisasi VO, Generate Lukisan Sumi-e Konsisten, & Koreografi
Setelah user mengonfirmasi audio VO sudah siap:
1. **Selaraskan detik per kata dengan Whisper**:
   ```bash
   python .agents/skills/nevan-ink-scroll/scripts/align_whisper.py <nama-folder> --script <nama-folder>/naskah-elevenlabs-v4.txt
   ```
2. **Generate Lukisan Sumi-e Ink Wash Konsisten (`assets/scene*.jpg`)** *(Sangat Direkomendasikan!)*:
   - Baca **`references/art-prompt-guide.md`** dan kunci **Style Anchor** kertas beras antik + sapuan tinta hitam arang + **hanya 1 aksen merah vermilion selektif** di momen simbolis (misal: bulan darah, daun merah, ikat kepala merah).
   - Panggil subagent `image-generator` secara paralel untuk 6–8 lukisan gulungan (`assets/scene1.jpg` .. `scene7.jpg`).
   - *(Opsional offline)*: Jika tanpa gambar kustom, gunakan `preset: 'jungleTree' | 'bloodMoon' | 'moonSilhouette'` bawaan `is-art.js`.
3. **Koreografikan `src/episode.js`** (baca `references/engine-api.md`):
   - Gunakan `transition: 'inkBleed'` (tinta meresap organik di kertas beras) atau `'brushSweep'` / `'scrollPan'` untuk perpindahan adegan.
   - Padukan kamera gulungan vertikal (`panFromY: 0.08, panToY: -0.08`) dengan zoom halus (`zoomFrom: 1.02, zoomTo: 1.14`).
   - Isi HUD sapuan kuas kiri atas (`tag` merah vermilion + `title` sapuan tinta hitam + `sub` keterangan ringkas) serta `beats[]` bila kategori berubah di tengah adegan.
   - Isi `highlightWords` dengan kata-kata dramatis agar otomatis disapu **kuas merah vermilion** di belakang caption ALL-CAPS!

---

### FASE 3 — Audit, Inspeksi QA Visual, Render 60 FPS, & Paket Publikasi ChatGPT
1. **Audit & Tangkap Frame QA**:
   ```bash
   cd <nama-folder>
   node pipeline/audit.cjs
   node pipeline/capture.cjs qa
   python pipeline/contact_sheet.py qa --zona
   ```
   **WAJIB periksa `out/qa_zona.jpg`** memakai `read_file`! Pastikan sapuan kuas HUD kiri atas, caption berkuas merah, cap Hanko merah di bawah, dan komposisi lukisan tinta seimbang serta bebas potong.
2. **Build Lengkap 60 FPS + Audio Suling `-14 LUFS` + Paket Publikasi ChatGPT**:
   ```bash
   python pipeline/build_all.py --ver v1 --fps 60 --segments 3 --skip-sheet --out <nama-episode>-v1.mp4
   ```
   Otomatis menjalankan: audit → sintesis BGM suling bambu & SFX kuas/gong → mastering `-14 LUFS` → render paralel `60 FPS` → mux MP4 → generator `out/publikasi-chatgpt.md`!
3. **Verifikasi Akhir MP4**: Ekstrak frame dari MP4 akhir memakai FFmpeg dan periksa sebelum dikirim ke user.

---

## 📚 Referensi Cepat
- [Panduan Prompt Lukisan Tinta Sumi-e Konsisten](references/art-prompt-guide.md)
- [Dokumentasi Engine & Properti Adegan (`src/episode.js`)](references/engine-api.md)
- [Blueprint Gaya & Struktur Narasi Scroll](references/style-blueprint.md)
- [Panduan VO ElevenLabs v4](references/elevenlabs-v4-guide.md)
- [Panduan Paket Publikasi ChatGPT](references/publish-kit-guide.md)
