---
name: nevan-biz-3d
description: Produksi video explainer Simulasi Bisnis, UMKM, Properti, & Demo Aplikasi bergaya 3D Miniature Clay-Toy Diorama (real-time Three.js WebGL 100% offline tanpa Blender!) dengan alur VO-First ElevenLabs v4 format 9:16 maupun 16:9. Menggabungkan 3 dunia 3D interaktif dalam satu engine: (1) `town` Diorama Kota & Bangunan 3D yang bisa naik lantai 1->2, cutaway denah kamar mini ber-AC, parkiran kanopi + deretan motor mini, antrean karakter clay, kios Laundry Koin bermesin cuci berputar, & selebrasi tim chibi; (2) `shop` Interior Toko UMKM 3D lengkap dengan kasir kayu, tumpukan cucian bernomor, mesin cuci berputar, karakter clay-toy bertopi ekspresif, balon dialog, & mockup Smartphone Interaktif (`statusTimeline` & `dashboardList`); serta (3) `mathStudio` Studio Matematika Keuangan 3D berisi pisau pemotong balok emas omzet (`revenueSlice`), timbangan fisik 3D seimbang `PAS!` (`balanceScale`), timeline balik modal 5 tahun (`roiTimeline`), & kubus misteri memantul (`mysteryCubes`). Lengkap dengan kartu breakdown keuangan atas (`ledgerCard`), subtitle karaoke pil kuning berbingkai navy, audio marimba upbeat + SFX taktil `-14 LUFS`, render 60fps MP4, & Paket Publikasi ChatGPT (`out/publikasi-chatgpt.md`).
---

# 🏘️ Nevan Biz 3D v1.0 — 3D Miniature Business Simulation & UMKM App Studio

Skill ini memproduksi video viral bergaya **Simulasi Bisnis & UMKM 3D Miniature Clay-Toy Diorama** (seperti konten viral simulasi kos-kosan, laundry, kafe, maupun demo sistem/aplikasi UMKM) **100% menggunakan Three.js WebGL real-time tanpa Blender dan tanpa aset gambar eksternal**, dalam format **9:16 (Reels/TikTok/Shorts)** maupun **16:9 (YouTube)** pada **`60 FPS`** dengan audio master **`-14 LUFS`**.

---

## 🚨 ATURAN WAJIB: ALUR VO-FIRST (ELEVENLABS v4)

Untuk setiap episode nyata dari user, **WAJIB berhenti di Gerbang 1** sebelum merender video:

### FASE 1 — Scaffold Proyek & Naskah Simulasi Bisnis VO ElevenLabs v4
1. **Scaffold folder episode**:
   ```bash
   python .agents/skills/nevan-biz-3d/scripts/create_episode.py <nama-folder> --judul "<Judul>" --handle "@namakamu" --format 9x16 --fps 60
   ```
2. **Tulis naskah VO** ke `<nama-folder>/naskah-elevenlabs-v4.txt` mengikuti pola viral **"Kalau Kamu... → Tapi... → Jadi... → Selamat!"** (`references/style-blueprint.md` & `references/elevenlabs-v4-guide.md`):
   - **Setup**: *"Kalau kamu beli rumah tua 800 juta dekat kampus..."* atau *"Kalau kamu buka laundry rumahan..."*
   - **Siklus Masalah → Upgrade (3–4x)**: *"Tapi motor numpuk di gang..."* → *"Jadi halaman depan kamu pasang kanopi..."* / *"Tapi pelanggan sering chat nanya cucian..."* → *"Jadi tiap nota dikirim otomatis lewat HP..."*
   - **Hitungan Realistis (Omzet → Potong Biaya → Bersih → Balik Modal → Insight Timbangan `PAS!`)**
   - **Penutup Interaktif**: *"Selamat, usahamu jalan pakai sistem! Kalau kamu mau buka di kota mana?"*
   - Durasi ideal: **45–90 detik**.
3. **BERHENTI & TAMPILKAN NASKAH** kepada user! Minta user menyimpan file audio ElevenLabs v4 ke `<nama-folder>/audio/` lalu membalas **"VO sudah siap"**.

---

### FASE 2 — Sinkronisasi VO & Koreografi 3 Dunia 3D (`src/episode.js`)
Setelah user mengonfirmasi VO sudah siap:
1. **Selaraskan detik per kata dengan Whisper**:
   ```bash
   python .agents/skills/nevan-biz-3d/scripts/align_whisper.py <nama-folder> --script <nama-folder>/naskah-elevenlabs-v4.txt
   ```
2. **Koreografikan `src/episode.js`** (baca `references/engine-api.md`):
   - Atur label bangunan di `worldConfig` (`buildingLabel`, `landmarkLabel`, `kioskLabel`, `shopCounterLabel`, `scaleLeftLabel`, `scaleRightLabel`).
   - Padukan secara dinamis 3 dunia 3D:
     - `world: 'town'` — Diorama bangunan 1→2 lantai (`upgradeFloor2At`), `cutaway: true` denah 8 kamar mini, `showCrowd`, `showMotorcycles`, `showCanopy`, `showKiosk`, & `celebrate: true`!
     - `world: 'shop'` — Interior toko UMKM + karakter clay-toy bertopi + balon percakapan `bubbles[]` + `featurePill` hijau + `phoneMockup` (`statusTimeline` / `dashboardList`)!
     - `world: 'mathStudio'` — Prop keuangan 3D: `revenueSlice` (pisau memotong balok emas omzet!), `balanceScale` (timbangan 3D seimbang `PAS!`), `roiTimeline` (5 tahun balik modal), & `mysteryCubes` (`[?] [?] [?]`) + `ledgerCard` di atas!

---

### FASE 3 — Audit, Inspeksi Visual QA, Render 60 FPS, & Paket Publikasi ChatGPT
1. **Audit & Tangkap Frame QA**:
   ```bash
   cd <nama-folder>
   node pipeline/audit.cjs
   node pipeline/capture.cjs qa
   python pipeline/contact_sheet.py qa --zona
   ```
   **WAJIB inspeksi `out/qa_zona.jpg`** dengan `read_file`! Pastikan sudut kamera 3D, `ledgerCard`, `phoneMockup`, prop 3D pisau/timbangan, dan subtitle pil kuning tidak saling tumpang tindih.
2. **Build Lengkap 60 FPS + Audio Marimba `-14 LUFS` + Paket Publikasi ChatGPT**:
   ```bash
   python pipeline/build_all.py --ver v1 --fps 60 --segments 3 --skip-sheet --out <nama-episode>-v1.mp4
   ```
3. **Verifikasi Akhir MP4**: Ekstrak frame acak dari MP4 akhir via FFmpeg dan pastikan tajam tanpa cacat visual.

---

## 📚 Referensi Cepat
- [Dokumentasi Engine 3D & Properti Adegan (`src/episode.js`)](references/engine-api.md)
- [Blueprint Pola Naskah "Kalau Kamu / Tapi / Jadi / Selamat"](references/style-blueprint.md)
- [Panduan VO ElevenLabs v4](references/elevenlabs-v4-guide.md)
- [Panduan Paket Publikasi ChatGPT](references/publish-kit-guide.md)
