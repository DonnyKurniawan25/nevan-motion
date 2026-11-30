---
name: nevan-pixel-story
description: Produksi video explainer & micro-storytelling Cozy 16-Bit Lo-Fi Anime Pixel Art (psikologi relatable, fakta sains singkat, overthinking, produktivitas, & budaya digital) dengan alur VO-First ElevenLabs v4 format vertikal 9:16 (Reels/TikTok/Shorts) maupun 16:9. Mendukung aset ilustrasi pixel art 16-bit AI yang konsisten (termasuk multi-frame pergantian ekspresi `frames[]`) MAUPUN 3 latar pixel prosedural offline, lengkap dengan HUD telemetri retro pixel bitmap 5x7 (`PSFont` termasuk live counter `22% -> 50%` & titik ketik animasi), kartu notifikasi chat modern melayang, gelembung ketik pixel, cahaya cyan layar HP + efek layar mati (`screenOffAt`), spinning pixel loader & garis panik di atas kepala karakter, subtitle word-pop ALL-CAPS ber-outline hitam + sorot kuning, audio lo-fi Rhodes/chiptune + SFX digital `-14 LUFS`, render 60fps MP4, dan generator otomatis Paket Publikasi ChatGPT (`out/publikasi-chatgpt.md`).
---

# 👾 Nevan Pixel Story v1.0 — Cozy 16-Bit Lo-Fi Anime Pixel Storytelling Studio

Skill ini memproduksi video pendek viral bergaya **Cozy 16-Bit Japanese Anime Pixel Art** — sangat cocok untuk topik **psikologi relatable, eksperimen sains singkat, overthinking malam hari, kebiasaan digital, & life insight** dalam format **9:16 (Reels/TikTok/Shorts)** maupun **16:9 (YouTube)** pada **`60 FPS`** dengan audio master **`-14 LUFS`**.

---

## 🚨 ATURAN WAJIB: ALUR VO-FIRST (ELEVENLABS v4)

Untuk setiap permintaan episode nyata dari user, **WAJIB berhenti di Gerbang 1** sebelum merender video:

### FASE 1 — Riset Singkat, Scaffold Proyek, & Naskah VO ElevenLabs v4
1. **Scaffold folder episode**:
   ```bash
   python .agents/skills/nevan-pixel-story/scripts/create_episode.py <nama-folder> --judul "<Judul>" --handle "@namakamu" --format 9x16 --fps 60
   ```
2. **Tulis naskah VO** ke `<nama-folder>/naskah-elevenlabs-v4.txt` mengikuti `references/elevenlabs-v4-guide.md` dan `references/style-blueprint.md`:
   - Bahasa Indonesia lisan yang **santai, dekat, punchy, & relatable** (kalimat pendek 5–12 kata!).
   - Struktur viral **Hook Relatable (0–3s) → Fakta Eksperimen/Sains (3–18s) → Twist Insight (18–26s) → Punchline + Seamless Loop Back ke Hook**.
   - Durasi ideal micro-storytelling pixel: **20–45 detik** (atau **60–90 detik** untuk topik lebih dalam).
3. **BERHENTI & TAMPILKAN NASKAH** kepada user! Jelaskan folder penyimpanan file audio hasil ElevenLabs v4:
   - Taruh file `.mp3` / `.wav` di `<nama-folder>/audio/` (misalnya `audio/vo.mp3`).
   - Minta user membalas **"VO sudah siap"** setelah audio dimasukkan.

---

### FASE 2 — Sinkronisasi VO, Generate 16-Bit Pixel Art Konsisten, & Koreografi
Setelah user mengonfirmasi VO sudah ada di `<nama-folder>/audio/`:
1. **Selaraskan detik per kata dengan Whisper**:
   ```bash
   python .agents/skills/nevan-pixel-story/scripts/align_whisper.py <nama-folder> --script <nama-folder>/naskah-elevenlabs-v4.txt
   ```
2. **Generate Ilustrasi 16-Bit Anime Pixel Art Konsisten (`assets/*.jpg`)** *(Sangat Direkomendasikan!)*:
   - Baca **`references/art-prompt-guide.md`** dan kunci **desain karakter protagonis yang sama persis** di seluruh adegan (misalnya: perempuan muda rambut bob hitam pendek + hoodie pastel lavender, palet malam indigo & cyan lembut, garis luar pixel gelap tajam).
   - Gunakan subagent `image-generator` secara paralel untuk menghasilkan 5–8 gambar `assets/scene*.jpg` (termasuk pasangan multi-frame ekspresi seperti `scene1_calm.jpg` + `scene1_shock.jpg` untuk efek animasi pergantian ekspresi!).
   - *(Opsional offline)*: Jika tidak memakai gambar kustom, setiap adegan bisa memakai `preset: 'bedroomPhone' | 'labExperiment' | 'deskLateNight'` bawaan `ps-art.js`.
3. **Koreografikan `src/episode.js`** (baca `references/engine-api.md`):
   - Pasang **Retro Pixel HUD kiri atas** (`eyebrow`, `headline`, `sub`, `counter: { from, to, suffix }`, atau `typingDots: true`).
   - Pasang **Kartu Notifikasi Chat** (`notification: { at, sender, message, time }`) di adegan hook/ending.
   - Pasang **Live Animated Pixel FX**: `phoneGlow`, `sweatDrop`, `pixelLoader`, `stressLines`, `typingBubble`, `lamps`, `sparkZap`, dan `screenOffAt` untuk momen layar HP padam dramatis!
   - Atur `captionMaxWords: 1` (atau `2` untuk frasa cepat) dan isi `highlightWords` dengan kata-kata kunci yang wajib menyala **kuning cerah**.

---

### FASE 3 — Audit, Inspeksi Visual QA, Render 60 FPS, & Paket Publikasi ChatGPT
1. **Audit & Tangkap Frame QA**:
   ```bash
   cd <nama-folder>
   node pipeline/audit.cjs
   node pipeline/capture.cjs qa
   python pipeline/contact_sheet.py qa --zona
   ```
   **WAJIB inspeksi `out/qa_zona.jpg`** dengan `read_file`! Pastikan HUD pixel kiri atas, kartu notifikasi, ekspresi karakter, FX loader/bubble, dan subtitle word-pop terbaca tajam & tidak saling bertabrakan.
2. **Build Lengkap 60 FPS + Mastering `-14 LUFS` + Paket Publikasi ChatGPT**:
   ```bash
   python pipeline/build_all.py --ver v1 --fps 60 --segments 3 --skip-sheet --out <nama-episode>-v1.mp4
   ```
   Perintah ini otomatis:
   - Mensintesis BGM Lo-Fi Rhodes / Chiptune + seluruh SFX (`notif`, `pop`, `tick`, `zap`, `stress`, `whoosh`, `poweroff`)
   - Mastering audio ke **`-14 LUFS`**
   - Merender video paralel **`60 FPS`** (H.264 BT.709 CRF 16) dan menggabungkannya dengan selisih A/V `< 5 ms`
   - Menghasilkan **`out/publikasi-chatgpt.md`** berisi caption sosmed, YouTube chapters, dan 3 prompt generate gambar thumbnail bergaya 16-bit pixel art siap lampir ke ChatGPT!
3. **Verifikasi Akhir MP4**: Ekstrak beberapa frame acak dari file MP4 akhir memakai FFmpeg dan periksa visualnya sebelum diserahkan ke user.

---

## 📚 Referensi Cepat
- [Panduan Prompt 16-Bit Pixel Art Konsisten](references/art-prompt-guide.md)
- [Dokumentasi Engine & Properti Adegan (`src/episode.js`)](references/engine-api.md)
- [Blueprint Gaya & Struktur Naskah Viral](references/style-blueprint.md)
- [Panduan Penulisan VO ElevenLabs v4](references/elevenlabs-v4-guide.md)
- [Panduan Paket Publikasi ChatGPT](references/publish-kit-guide.md)
