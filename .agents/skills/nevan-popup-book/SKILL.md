---
name: nevan-popup-book
description: >-
  Produksi video dokumenter & storytelling 3D Pop-Up Storybook / Buku Diorama Kertas 3D (VO-First
  Workflow untuk ElevenLabs v4) format 16:9 (YouTube dokumenter) maupun 9:16 (Reels/Shorts/TikTok).
  Menghadirkan buku pop-up terbuka di atas meja kayu gelap, potongan kertas die-cut bertepi putih tebal
  yang melipat & berdiri tegak 3D dengan pantulan pegas karton, transisi balik halaman kertas 3D
  melengkung 180° nyata, lentera PointLight hangat + efek lampu padam dramatis, cuaca hujan 3D, badge bab
  dokumenter, subtitle karaoke sorot emas, SFX kertas fisik prosedural, mastering -14 LUFS, render 60fps
  MP4, dan generator otomatis Paket Publikasi ChatGPT (`out/publikasi-chatgpt.md`).
---

# Nevan Pop-Up Book 3D v1.0 — 3D Pop-Up Paper Diorama Storybook Studio (`nevan-popup-book`)

Skill lengkap untuk memproduksi video **Dokumenter, Sejarah, Biografi, Cerita Rakyat, maupun Explainer Bergaya Buku Pop-Up Kertas 3D** secara end-to-end dengan alur wajib **VO-First** (ElevenLabs v4) dan **Paket Publikasi ChatGPT** otomatis!

Baca referensi lengkap sebelum produksi:
- Referensi API cutout, mood, cuaca, & halaman buku: [references/engine-api.md](./references/engine-api.md)
- Blueprint estetika diorama kertas & pencahayaan: [references/style-blueprint.md](./references/style-blueprint.md)
- Panduan naskah ElevenLabs v4: [references/elevenlabs-v4-guide.md](./references/elevenlabs-v4-guide.md)
- Panduan Paket Publikasi ChatGPT: [references/publish-kit-guide.md](./references/publish-kit-guide.md)

---

## 1. Keunggulan Mesin `nevan-popup-book` v1.0

- **Real 3D Hinged Paper Cutouts (`npb-cutouts.js`)**: 19+ aset cutout bertepi putih karton otomatis (`rumahGadang`, `fortress`, `villageHouse`, `mosque`, `citySkyline`, `ship`, `hills`, `mountain`, `palmTree`, `pineTree`, `bush`, `lantern` dengan PointLight 3D nyata, `decreeCard` bersegel lilin merah, `infoCard`, `heroFemale`, `heroMale`, `soldier`, `crowdSilhouette`, `campfire`) + callback `draw(ctx, w, h)` kustom yang **otomatis** diberi tepi die-cut putih & serat kertas!
- **Real 3D Curved Page-Turn (`npb-book.js`)**: Sebelum halaman berganti, seluruh potongan kertas melipat rata ke permukaan buku, kamera terangkat lembut (*crane-up*), lalu lembaran kertas 3D melengkung membalik 180° melintasi lipatan tengah (*spine*) menuju bab berikutnya!
- **Atmosfer & Pencahayaan Sinematik**: 5 preset mood (`night`, `day`, `rain`, `sunset`, `warmStudio`), efek lampu/lentera padam mendadak (`lightsOutAt`), hujan miring 3D + kilat petir (`weather: 'rain' | 'storm'`), dan kunang-kunang/debu hangat (`weather: 'fireflies'`).
- **Audio Fisik Kertas & BGM Dokumenter**: SFX prosedural `pageFlip`, `paperFold`, `paperPop`, `stamp`, `lanternOff`, `thunder` + BGM piano/cello dokumenter auto-ducking termaster di `-14 LUFS`.
- **Dual Format (`16x9` & `9x16`) + Paket Publikasi ChatGPT**: Mendukung YouTube horizontal `1920×1080` maupun vertikal `1080×1920`, serta otomatis menghasilkan `out/publikasi-chatgpt.md` berisi caption sosmed, chapters YouTube, dan 3 prompt generate thumbnail buku pop-up 3D!

---

## 2. Alur Produksi End-to-End (VO-FIRST WORKFLOW!)

### TAHAP 1 — Buat Proyek & Tulis Naskah Storytelling Khusus ElevenLabs v4
1. Buat folder proyek episode baru:
   ```bash
   python .agents/skills/nevan-popup-book/scripts/create_episode.py <folder-episode> --judul "<Judul Kisah>" --handle "@namakamu" --format 16x9 --fps 60
   ```
   *(Ganti `--format 9x16` jika ingin versi vertikal Reels/TikTok/Shorts).*
2. Tulis naskah storytelling/dokumenter bahasa Indonesia yang sinematik, mengalir, penuh visual konkret (mengikuti [references/elevenlabs-v4-guide.md](./references/elevenlabs-v4-guide.md)):
   - Simpan versi ElevenLabs v4 di `<folder-episode>/naskah-elevenlabs-v4.txt`.
   - Simpan versi bersih di `<folder-episode>/naskah-caption.txt`.
3. **GERBANG WAJIB (BERHENTI & TUNGGU USER!)**:
   - **JANGAN** merender video sebelum user menghasilkan audio VO-nya di ElevenLabs v4 dan menaruhnya di `<folder-episode>/audio/` *(kecuali user secara eksplisit meminta VO demo otomatis via Edge-TTS)*.

### TAHAP 2 — Impor VO & Penyelarasan Kata (`words.js`)
```bash
python .agents/skills/nevan-popup-book/scripts/synth_vo.py <folder-episode> --input <path-vo-user>
python .agents/skills/nevan-popup-book/scripts/align_whisper.py <folder-episode> --model small --lang id --script <folder-episode>/naskah-caption.txt
```

### TAHAP 3 — Koreografi Halaman Buku Pop-Up 3D (`src/episode.js`)
Susun array `pages[]` mengikuti jeda bab di `src/words.js`:
- Beri setiap halaman `id`, `start`, `end`, `mood` (`night`, `day`, `rain`, `sunset`, `warmStudio`), `chapter` (badge bab kiri atas), opsional `weather` (`rain`, `storm`, `fireflies`), opsional `lightsOutAt` (detik dramatis saat lentera padam!), dan daftar `cutouts[]`.
- Atur kedalaman lapis `z` dari belakang ke depan (`-2.4` bukit → `-1.4` bangunan → `-0.6` pohon/dekrit → `+0.4..+1.3` tokoh/siluet depan) serta `at` (detik pop-up) tepat saat elemen tersebut disebut narator!

### TAHAP 4 — Audit & Inspeksi Visual QA (WAJIB!)
```bash
node <folder-episode>/pipeline/audit.cjs
node <folder-episode>/pipeline/capture.cjs qa
python <folder-episode>/pipeline/contact_sheet.py qa --zona
```
Periksa `<folder-episode>/out/qa_zona.jpg` secara visual (termasuk menangkap momen tengah balik halaman 3D untuk memastikan lipatan kertas & komposisi setiap halaman bersih dan dramatis).

### TAHAP 5 — Render 60fps MP4 & Paket Publikasi ChatGPT
```bash
python <folder-episode>/pipeline/build_all.py --ver v1 --fps 60 --segments 3 --out final-popup-v1.mp4
```
Pipeline otomatis menjalankan audio synth kertas/dokumenter, mastering `-14 LUFS`, render 60fps paralel, mux MP4 (`decode OK`, selisih A/V `< 80 ms`), dan membuat `<folder-episode>/out/publikasi-chatgpt.md` siap lampir ke ChatGPT!

---

## 3. Instalasi Global (Opsional)
```bash
python .agents/skills/nevan-popup-book/scripts/install_global.py
```
