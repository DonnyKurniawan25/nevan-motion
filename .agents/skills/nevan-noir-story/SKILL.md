---
name: nevan-noir-story
description: >-
  Produksi video storytelling 2.5D Dark Folklore, Mitos Nusantara, Horor, Misteri, & True Crime Motion
  Comic (VO-First Workflow untuk ElevenLabs v4) format vertikal 9:16 (Reels/TikTok/Shorts) maupun 16:9.
  Mendukung 8 latar komik tinta gelap cel-shaded bawaan + karakter foreground 2.5D berartikulasi
  (langsung jalan 100% offline) MAUPUN ilustrasi AI kustom (`assets/*.png`), lengkap dengan efek Ken Burns,
  kabut mengalir, kedipan lampu minyak hangat, kunang-kunang, asap dupa, siluet rumput bawah, 4 transisi
  atmosfer, header editorial 3-baris dinamis (`beats[]`), caption ALL-CAPS Impact ber-outline hitam + sorot
  emas, audio misteri/pelog -14 LUFS, render 60fps MP4, & Paket Publikasi ChatGPT (`out/publikasi-chatgpt.md`).
---

# Nevan Noir Story 2.5D v1.0 — Dark Folklore & Mystery Motion Comic Studio (`nevan-noir-story`)

Skill lengkap untuk memproduksi video **Mitos Nusantara, Cerita Rakyat, Misteri, Horor, Dark History, maupun True Crime** bergaya **2.5D Motion Comic Tinta Gelap Cel-Shaded** secara end-to-end dengan alur wajib **VO-First** (ElevenLabs v4) dan **Paket Publikasi ChatGPT** otomatis!

Baca referensi lengkap sebelum produksi:
- Panduan Prompt Ilustrasi Komik Gelap Konsisten (Pro Workflow): [references/art-prompt-guide.md](./references/art-prompt-guide.md)
- Referensi API 8 latar komik, 5 karakter, custom AI image, efek atmosfer & beats: [references/engine-api.md](./references/engine-api.md)
- Blueprint estetika moonlit comic & tipografi noir: [references/style-blueprint.md](./references/style-blueprint.md)
- Panduan naskah ElevenLabs v4: [references/elevenlabs-v4-guide.md](./references/elevenlabs-v4-guide.md)
- Panduan Paket Publikasi ChatGPT: [references/publish-kit-guide.md](./references/publish-kit-guide.md)

---

## 1. Keunggulan Mesin `nevan-noir-story` v1.0

- **Dual Asset Support (Offline Built-In + Custom AI Art)**:
  - **100% Siap Pakai Offline (`ns-art.js`)**: 8 adegan komik gelap cel-shaded (`bedroomMoonlight`, `villageNight`, `bambooCorridor`, `banyanShrine`, `dimTableDeal`, `lockedDoorChest`, `vanityMirrorCrab`, `floorMirrorCoins`) + karakter foreground berartikulasi (`spiritChild`, `shadowEntity`, `hoodedFigure`).
  - **Custom AI Illustration (`assets/*.png`)**: Cukup tambahkan `image: 'assets/adegan1.png'` (dan opsional `characterImage: 'assets/karakter.png'` berlatar transparan) — engine otomatis membungkusnya dengan efek 2.5D Ken Burns, kabut malam, kedip lampu minyak, kunang-kunang, & siluet rumput bawah!
- **Efek 2.5D Hidup 60fps (`ns-fx.js`)**: Kamera Ken Burns + goyangan handheld mistis, kabut berjalan (*rolling mist*), kedip lentera/lampu minyak di koordinat `(x, y)`, asap dupa mengepul, kunang-kunang melayang, siluet rumput bergoyang di tepi bawah, dan 4 transisi atmosfer (`crossfade`, `mistWipe`, `lampFlicker`, `darkZoom`).
- **Header Editorial 3-Baris Dinamis + Caption Impact (`ns-ui.js`)**: Header kiri atas (`EYEBROW` abu + `JUDUL` putih tebal + `subjudul` emas) berganti halus per ketukan cerita (`beats[]`), dipadukan caption tengah-bawah ALL-CAPS tebal ber-outline hitam dengan kata kunci sorot emas `#facc15`.
- **Audio Misteri & Pelog Nusantara (`synth_audio.py`)**: BGM drone gelap + dentingan minor/pelog lembut + SFX misteri (`boom`, `whisper`, `chime`, `heartbeat`, `flicker`, `creak`), termaster di `-14 LUFS`, render `60 FPS`, plus generator otomatis `out/publikasi-chatgpt.md`.

---

## 2. Alur Produksi End-to-End (VO-FIRST WORKFLOW!)

### TAHAP 1 — Buat Proyek & Tulis Naskah Misteri/Folklore Khusus ElevenLabs v4
1. Buat folder proyek episode baru:
   ```bash
   python .agents/skills/nevan-noir-story/scripts/create_episode.py <folder-episode> --judul "<Judul Misteri>" --handle "@namakamu" --format 9x16 --fps 60
   ```
2. Tulis naskah storytelling misteri/mitos yang memikat sejak kalimat pertama (*hook* penasaran, ritme tenang bertenaga, detail visual kuat):
   - Simpan versi ElevenLabs v4 di `<folder-episode>/naskah-elevenlabs-v4.txt`.
   - Simpan versi bersih di `<folder-episode>/naskah-caption.txt`.
3. **GERBANG WAJIB (BERHENTI & TUNGGU USER!)**:
   - **JANGAN** merender video sebelum user menghasilkan audio VO-nya di ElevenLabs v4 dan menaruhnya di `<folder-episode>/audio/` *(kecuali user secara eksplisit meminta VO demo otomatis)*.
   - *(Opsional)* Jika user ingin memakai ilustrasi AI kustom buatan sendiri / `image-generator`, taruh PNG-nya di `<folder-episode>/assets/`.

### TAHAP 2 — Impor VO & Penyelarasan Kata (`words.js`)
```bash
python .agents/skills/nevan-noir-story/scripts/synth_vo.py <folder-episode> --input <path-vo-user>
python .agents/skills/nevan-noir-story/scripts/align_whisper.py <folder-episode> --model small --lang id --script <folder-episode>/naskah-caption.txt
```

### TAHAP 3 — Koreografi Adegan 2.5D & Micro-Beats (`src/episode.js`)
Susun `scenes[]` mengikuti timestamp `src/words.js`:
- Pilih `scene` bawaan (atau `image: 'assets/...'`), atur `transition` (`crossfade`, `mistWipe`, `lampFlicker`, `darkZoom`), `zoomFrom`/`zoomTo`, dan opsional `character` foreground.
- Isi array `beats: [{ at, eyebrow, title, sub }]` setiap 2–4 detik agar header 3-baris kiri atas terus hidup mengikuti ritme cerita!
- Daftarkan kata kunci penekanan di `highlightWords: [...]` supaya caption penting menyala emas `#facc15`.

### TAHAP 4 — Audit & Inspeksi Visual QA (WAJIB!)
```bash
node <folder-episode>/pipeline/audit.cjs
node <folder-episode>/pipeline/capture.cjs qa
python <folder-episode>/pipeline/contact_sheet.py qa --zona
```
Periksa `<folder-episode>/out/qa_zona.jpg` secara visual untuk memastikan kontras teks, zona aman 9:16, kabut, cahaya lampu minyak, dan posisi karakter foreground.

### TAHAP 5 — Render 60fps MP4 & Paket Publikasi ChatGPT
```bash
python <folder-episode>/pipeline/build_all.py --ver v1 --fps 60 --segments 3 --out final-noir-v1.mp4
```
Pipeline otomatis menghasilkan video MP4 `60 FPS` (`-14 LUFS`, selisih A/V `< 80 ms`) beserta `<folder-episode>/out/publikasi-chatgpt.md` siap lampir ke ChatGPT!

---

## 3. Instalasi Global (Opsional)
```bash
python .agents/skills/nevan-noir-story/scripts/install_global.py
```
