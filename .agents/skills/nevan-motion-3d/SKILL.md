---
name: nevan-motion-3d
description: >-
  Produksi video explainer 3D Motion Graphic v3.3 Dual-Mode (VO-First Workflow untuk ElevenLabs v4)
  vertikal 9:16 maupun 16:9 dengan 2 tipe visual resmi: (1) mode `character` (presenter karakter 3D
  Voxel Chibi wajah muda ekspresif + UI interaktif), dan (2) mode `motion-only` (murni Motion Graphic
  3D tanpa karakter dengan panggung tengah penuh, 3D tilt interaktif, headline kinetik, workflow diagram
  SVG, bento showcase, sub-kartu penjelas, dan progress bar langkah). Lengkap dengan 6 transisi broadcast
  SVG+3D, 10 widget UI Glassmorphism, caption karaoke spring-pop, 9 latar studio 3D, mastering -14 LUFS,
  render 60fps MP4, dan generator otomatis Paket Publikasi ChatGPT (`out/publikasi-chatgpt.md` berisi
  caption sosmed, caption/chapters YouTube, dan prompt generate gambar thumbnail siap lampir ke ChatGPT).
---

# Nevan Motion 3D v3.3 — Dual-Mode, VO-First & ChatGPT Publish Kit Studio (`nevan-motion-3d`)

Skill lengkap untuk memproduksi video **3D Motion Graphic Explainer** secara end-to-end dengan **2 Tipe Visual Resmi**, alur wajib **VO-First** (ElevenLabs v4), hingga **Paket Publikasi Siap Lampir ke ChatGPT (`out/publikasi-chatgpt.md`)**!

Baca referensi lengkap sebelum mulai produksi:
- Panduan naskah ElevenLabs v4: [references/elevenlabs-v4-guide.md](./references/elevenlabs-v4-guide.md)
- Arsitektur visual & prinsip animasi: [references/style-blueprint.md](./references/style-blueprint.md)
- API lengkap 2 mode, 10 widget UI, 16 pose, 8 ekspresi, 6 transisi, & 9 studio 3D: [references/engine-api.md](./references/engine-api.md)
- Panduan Paket Publikasi ChatGPT (Caption Sosmed, YouTube & Prompt Thumbnail): [references/publish-kit-guide.md](./references/publish-kit-guide.md)

---

## 1. Dua Tipe Visual Resmi (`--mode`)

Saat memulai proyek baru, pilih salah satu dari 2 tipe (atau tanyakan ke user jika belum disebutkan):

| Tipe (`config.mode`) | Deskripsi & Karakteristik | Kapan Dipakai |
|---|---|---|
| **`character`** | Presenter **Karakter 3D Voxel Chibi** wajah muda ekspresif (rig hierarkis pelvis–spine–lutut–siku, 8 ekspresi wajah morphing otomatis reaktif UI, jalan halus kiri–kanan) + UI Glassmorphism di zona atas | Storytelling personal, edukasi ramah pemula, personal branding dengan karakter maskot |
| **`motion-only`** | **Murni Motion Graphic 3D Interaktif** tanpa karakter! Panggung tengah penuh (`y = 298–1366px`) berisi **Kinetic Headline**, widget utama ber-**3D perspective tilt**, **Workflow Diagram SVG** & **Bento Showcase**, **Explainer Sub-Cards**, **Live Step Progress Track**, aksen geometris 3D melayang, dan **Tablet 3D terpusat** | Explainer teknologi/SaaS/tutorial modern yang fokus 100% pada penjelasan visual & gerakan UI interaktif |

### Keunggulan Mesin v3.2
- **Alur Wajib VO-First (ElevenLabs v4 Ready)**: Tidak pernah merender video sebelum file VO asli user siap, sehingga ritme adegan, klik kursor UI, transisi, dan caption 100% sinkron dengan intonasi suara user.
- **6 Transisi Adegan Broadcast (`nm3d-transitions.js`)**: `swishRight`, `swishLeft`, `splitCurtain`, `zoomDive`, `irisCircle`, `liftReveal` berbasis SVG vektor penuh + ayunan kamera 3D + animasi keluar/masuk jendela UI.
- **10 Widget UI Hyper-Interaktif (`nm3d-ui.js`)**: 8 widget macOS/SaaS klasik (`rejectionCards`, `checklistCard`, `installerWidget`, `dropzoneAnalyzer`, `skillBuilderWidget`, `darkGlassAudioPanel`, `renderDashboardWidget`, `ctaFloatingCard`) + 2 widget explainer modern (`workflowDiagram` & `bentoShowcase`), kursor melengkung Bézier, drag-and-drop + laser scan, live typewriter, equalizer reaktif VO, konfeti, dan caption karaoke spring-pop.

---

## 2. Alur Produksi End-to-End (DILARANG MELOMPATI GERBANG VO!)

### TAHAP 1 — Pilih Tipe, Buat Proyek & Tulis Naskah VO Khusus ElevenLabs v4
1. Pastikan tipe visual (`--mode character` atau `--mode motion-only`), format (`9x16` / `16x9`), dan durasi target sudah jelas, lalu buat folder proyek episode baru:
   ```bash
   python .agents/skills/nevan-motion-3d/scripts/create_episode.py <folder-episode> --judul "<Judul Episode>" --mode motion-only --handle "@namakamu" --brand "N" --format 9x16 --fps 60
   ```
   *(Ganti `--mode motion-only` menjadi `--mode character` jika ingin memakai karakter 3D Voxel Chibi).*
2. Tulis naskah VO bahasa Indonesia lisan yang santai, konkret, mudah dipahami orang awam, sesuai durasi target user (mis. `1:30 – 2:00` = `~205–250 kata`) mengikuti [references/elevenlabs-v4-guide.md](./references/elevenlabs-v4-guide.md):
   - Simpan versi siap *copy-paste* ke ElevenLabs v4 di `<folder-episode>/naskah-elevenlabs-v4.txt` (pakai audio tags hemat seperti `[warmly]`, `[pause]`, `[short pause]`, tanpa tag SSML!).
   - Simpan versi bersih di `<folder-episode>/naskah-caption.txt`.
3. **GERBANG WAJIB (BERHENTI & TUNGGU USER!)**:
   - **JANGAN** menyusun `episode.js` atau merender video sebelum user selesai membuat audio VO-nya di ElevenLabs v4!
   - Serahkan naskah `naskah-elevenlabs-v4.txt` ke user, minta user merekam/generate VO di ElevenLabs v4 lalu menaruh file audionya (`.mp3` / `.wav`) di `<folder-episode>/audio/` (atau mengirim path file-nya).
   - *(Hanya gunakan Edge-TTS jika user secara eksplisit meminta VO otomatis tanpa ElevenLabs).*

### TAHAP 2 — Impor VO User & Penyelarasan Kata (`words.js`)
Setelah file VO user tersedia:
```bash
python .agents/skills/nevan-motion-3d/scripts/synth_vo.py <folder-episode> --input <path-vo-user>
python .agents/skills/nevan-motion-3d/scripts/align_whisper.py <folder-episode> --model small --lang id --script <folder-episode>/naskah-caption.txt
```
Tinjau `<folder-episode>/src/words.js` untuk memastikan ejaan brand/istilah tampil rapi dan cek durasi total `VO_DURATION`.

### TAHAP 3 — Koreografi Adegan 3D Mengikuti Timestamp VO Asli
1. Sesuaikan identitas kreator & `mode` (`'character'` atau `'motion-only'`) di `<folder-episode>/src/config.js`.
2. Susun `<folder-episode>/src/episode.js` **tepat mengikuti jeda kalimat di `src/words.js`**:
   - Bagi menjadi 8–12 adegan menggunakan variasi 9 studio 3D dan 6 transisi broadcast.
   - Sinkronkan waktu kemunculan kartu UI (`at`, `clickAt`, `dropAt`, `doneAt`) tepat pada detik kata yang bersangkutan diucapkan di `words.js`!
   - **Khusus mode `character`**: tambahkan perpindahan jalan halus kiri ↔ kanan (`char.keyframes` dengan `dur: 1.2–1.5`) serta 1–2 pose bersiluet jelas per adegan.
   - **Khusus mode `motion-only`**: lengkapi setiap adegan dengan `headline` (judul kinetik di atas widget), variasi widget interaktif (termasuk `workflowDiagram` & `bentoShowcase`), `highlights` (2–3 kartu penjelas tersinkron VO di bawah widget), dan `stepTrack` (peta progres langkah) agar seluruh panggung tengah hidup, informatif, dan padat gerak!

### TAHAP 4 — Audit Deterministik & Inspeksi Visual QA (WAJIB!)
```bash
node <folder-episode>/pipeline/audit.cjs
node <folder-episode>/pipeline/capture.cjs qa
python <folder-episode>/pipeline/contact_sheet.py qa --zona
```
Periksa `<folder-episode>/out/qa_zona.jpg` secara visual untuk memastikan zona aman 9:16 (otomatis menyesuaikan `character` vs `motion-only`), keterbacaan teks UI, transisi, dan tata letak bersih tanpa tumpang tindih.

### TAHAP 5 — Mastering Audio, Render 60fps Final MP4 & Paket Publikasi ChatGPT
1. *(Disarankan)* Tulis file kustomisasi `<folder-episode>/src/publish.json` (lihat [references/publish-kit-guide.md](./references/publish-kit-guide.md)) agar hook caption, judul YouTube, hashtag, dan teks cover/thumbnail 100% tajam mengikuti topik episode.
2. Jalankan pipeline build lengkap (otomatis menjalankan render 60fps + mux MP4 + generator `out/publikasi-chatgpt.md`):
   ```bash
   python <folder-episode>/pipeline/build_all.py --ver v1 --fps 60 --segments 3 --out final-v1.mp4
   ```
   *(Atau buat/perbarui paket publikasinya kapan saja tanpa render ulang: `python .agents/skills/nevan-motion-3d/scripts/generate_publish_kit.py <folder-episode>`).*
3. Pastikan log akhir mencetak `LULUS`, selisih A/V `< 80 ms`, mastering `-14 LUFS`, decode FFmpeg `0 error`, verifikasi sampel frame dari file `.mp4` hasil akhir, dan serahkan **file video `.mp4` beserta `<folder-episode>/out/publikasi-chatgpt.md`** yang siap dilampirkan user langsung ke ChatGPT untuk eksekusi caption sosmed, caption YouTube, hingga generate gambar thumbnail!

---

## 3. Instalasi Global (Opsional)
```bash
python .agents/skills/nevan-motion-3d/scripts/install_global.py
```
