# 🎬 Nevan Motion 3D Skill (v3.3) — Google Antigravity

> **Buat video 3D Motion Graphic Explainer `60 FPS` otomatis pakai AI — tanpa Blender dan tanpa After Effects!**
> Mendukung **2 Mode Visual Resmi** (`motion-only` & `character`), alur **VO-First ElevenLabs v4**, mastering audio **`-14 LUFS`**, dan generator otomatis **Paket Publikasi ChatGPT (`out/publikasi-chatgpt.md`)** untuk caption & thumbnail!

---

## ✨ Preview 2 Mode Visual Resmi

| Mode 1: Pure Motion Graphic 3D (`motion-only`) | Mode 2: Karakter 3D Voxel Chibi (`character`) |
| :---: | :---: |
| ![Preview Pure Motion Graphic 3D](docs/preview-motion-only.jpg) | ![Preview Karakter 3D Voxel Chibi](docs/preview-character.jpg) |
| **Fokus penuh ke penjelasan visual:** panggung tengah luas, *Kinetic Headline*, efek 3D tilt mengikuti kursor, *Workflow Diagram SVG*, *Bento Showcase*, sub-kartu penjelas, progress track langkah, & Tablet 3D terpusat | **Storytelling personal ramah pemula:** presenter Karakter 3D Voxel Chibi wajah muda ekspresif, lip-sync presisi ke suara VO, 8 ekspresi morphing reaktif UI, jalan halus kiri–kanan, & jendela UI Glassmorphism |

---

## 🚀 Fitur Utama v3.3

- **Dual Mode Visual (`--mode motion-only` | `--mode character`)**: Pilih gaya murni motion graphic 3D interaktif atau dengan presenter karakter 3D Voxel Chibi.
- **Alur Wajib VO-First (ElevenLabs v4 Ready)**: Skill menulis naskah santai khusus ElevenLabs v4 dulu → kamu generate VO dengan suara favoritmu → seluruh animasi 3D, transisi, klik kursor, & caption karaoke disinkronkan 100% mengikuti timestamp VO aslimu via Faster-Whisper.
- **10 Widget UI Glassmorphism Hyper-Interaktif**:
  `rejectionCards`, `checklistCard`, `installerWidget`, `dropzoneAnalyzer` (drag-and-drop nyata + sinar laser scan), `skillBuilderWidget` (live typewriter), `darkGlassAudioPanel` (7-bar equalizer reaktif VO), `renderDashboardWidget` (counter frame berjalan), `ctaFloatingCard`, plus 2 widget baru **`workflowDiagram`** (alur node SVG menyala) & **`bentoShowcase`**.
- **6 Transisi Broadcast SVG + 3D Kamera**: `swishRight`, `swishLeft`, `splitCurtain`, `zoomDive`, `irisCircle`, `liftReveal`.
- **9 Latar Studio 3D WebGL (Three.js)**: `studioDesk`, `studioWhiteboard`, `nightCoding`, `creativeBoard`, `portfolioStand`, `nightCity`, `dashboardDesk`, `tabletShowcase`, `skyCityCTA`.
- **Pipeline Broadcast Otomatis**: Audit zona aman 9:16 & 16:9, lembar QA visual otomatis, synth BGM + SFX prosedural, mastering `-14 LUFS`, dan render paralel **MP4 `60 FPS` H.264 BT.709** dengan selisih A/V `< 10 ms`.
- **Paket Publikasi Siap Lampir ke ChatGPT (`out/publikasi-chatgpt.md`)**: Otomatis menghasilkan file berisi instruksi eksekusi untuk ChatGPT, caption IG Reels/TikTok/Threads/YouTube, Chapters/Timestamps akurat, template balasan DM CTA, serta **3 prompt generate gambar thumbnail/cover** siap dieksekusi oleh Image Generator ChatGPT!

---

## 🛠️ Persyaratan Sistem

Pastikan 4 tools gratis ini sudah terpasang di komputermu:
1. **Node.js** (v18+ / v22+ disarankan)
2. **Python** (3.10+)
3. **FFmpeg** (pastikan `ffmpeg` & `ffprobe` ada di PATH)
4. **Google Chrome** (atau Microsoft Edge di Windows)

---

## 📦 Cara Pasang di Google Antigravity (3 Menit Saja!)

### 1. Clone atau Download Repository Ini
```bash
git clone https://github.com/DonnyKurniawan25/nevan-motion.git
cd nevan-motion
```

### 2. Install Dependensi Node.js & Python
```bash
npm install
pip install -r requirements.txt
```

### 3. Buka Folder Ini di Google Antigravity
- Buka folder `nevan-motion` sebagai workspace di **Google Antigravity**.
- Folder `.agents/skills/nevan-motion-3d/` **langsung otomatis dikenali oleh Antigravity tanpa setting ribet!**
- *(Opsional — Pasang Global agar bisa dipakai di semua proyek lain)*:
  ```bash
  python .agents/skills/nevan-motion-3d/scripts/install_global.py
  ```

---

## 🎯 Cara Pakai (Alur VO-First di Antigravity)

Kamu bebas memilih model AI apa saja di Google Antigravity (misalnya **Gemini 4 Neon** atau **Gemini 4 Hydrogen**), lalu kirim prompt seperti contoh berikut:

### Contoh Prompt Mode Pure Motion Graphic (Tanpa Karakter)
> *"Pakai skill `nevan-motion-3d` mode `motion-only` (tanpa karakter), format portrait 9:16 durasi 1:30–2 menit. Topiknya: **Cara Bikin Website Portofolio Otomatis Pakai AI Tanpa Coding**. Buat dulu narasi VO santai untuk ElevenLabs v4, nanti setelah VO-nya aku buat baru eksekusi motion graphic 3D-nya."*

### Contoh Prompt Mode Karakter 3D Voxel Chibi
> *"Pakai skill `nevan-motion-3d` mode `character`, format portrait 9:16 durasi 90 detik, handle `@namakamu`. Topiknya: **5 Kesalahan Pemula Saat Pakai AI**. Buat narasi VO dulu untuk ElevenLabs v4."*

### Langkah Selanjutnya Setelah Prompt:
1. **Salin Naskah ke ElevenLabs v4** — Skill akan membuat `naskah-elevenlabs-v4.txt` lalu berhenti menunggumu.
2. **Taruh File VO di Folder Episode** — Simpan hasil suara (`.mp3` atau `.wav`) ke `<folder-episode>/audio/`.
3. **Kabari Antigravity: `"VO sudah siap"`** — Skill langsung menyelaraskan detik per kata, menyusun koreografi 3D + transisi + UI interaktif, melakukan QA visual, merender **MP4 `60 FPS`** (`-14 LUFS`), dan membuat **`out/publikasi-chatgpt.md`**.
4. **Lampirkan `out/publikasi-chatgpt.md` ke ChatGPT** — Ketik `"Eksekusi semua instruksi di file ini sekarang!"` agar ChatGPT memoles semua caption sosmed/YouTube sekaligus langsung men-generate gambar thumbnail-nya!

---

## 📁 Struktur Skill

```text
.agents/skills/nevan-motion-3d/
├── SKILL.md                          # Instruksi utama skill v3.3 (Dual-Mode + VO-First + Publish Kit)
├── references/
│   ├── elevenlabs-v4-guide.md        # Panduan gaya bahasa & audio tags ElevenLabs v4
│   ├── engine-api.md                 # Referensi lengkap 2 mode, 10 widget UI, 16 pose, 6 transisi, 9 studio 3D
│   ├── publish-kit-guide.md          # Panduan Paket Publikasi ChatGPT & kustomisasi publish.json
│   └── style-blueprint.md            # Blueprint visual, zona aman 9:16 & 16:9, prinsip animasi
├── scripts/
│   ├── create_episode.py             # Scaffold episode baru (--mode character | motion-only)
│   ├── synth_vo.py                   # Impor VO ElevenLabs v4 (atau fallback Edge-TTS)
│   ├── align_whisper.py              # Penyelarasan timestamp per kata (Faster-Whisper)
│   ├── generate_publish_kit.py       # Generator manual out/publikasi-chatgpt.md
│   └── install_global.py             # Opsional: pasang skill secara global
└── assets/starter/
    ├── index.html                    # Canvas WebGL Three.js + Dual-Mode 3D Motion UI Layer
    ├── engine/                       # nm3d-core, nm3d-character, nm3d-scenes, nm3d-ui, nm3d-transitions
    └── pipeline/                     # audit, capture, contact_sheet, synth_audio, master_audio, render_video, mux_final, publish_kit, build_all
```

---

## 📄 Lisensi

Proyek ini dirilis di bawah lisensi [MIT](LICENSE). Bebas digunakan, dimodifikasi, dan dibagikan kembali!
