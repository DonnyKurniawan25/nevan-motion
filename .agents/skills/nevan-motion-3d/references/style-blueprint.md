# Style Blueprint v2.0 — Nevan Motion 3D

Panduan komposisi, prinsip animasi karakter fluida (Disney 12-Principles), dan interaktivitas motion graphic v2.0.

## 1. Zona Aman Vertikal 9:16 (`1080 × 1920`)
- `0% – 7.5%`: Status bar ponsel (kosong).
- `7.6% – 11.8%`: Header Brand (`@handle` kiri + kotak logo kanan).
- `12.1% – 15.6%`: Pill Langkah gelap/terang di tengah.
- `16.0% – 43.5%`: Panggung UI 2D Glassmorphism (dijamin tidak menutupi wajah karakter 3D!).
- `44.5% – 78.5%`: Hero Karakter 3D Voxel Chibi (kepala besar ekspresif + 2-sendi lengan + studio 3D).
- `72.0% – 77.0%`: Caption Karaoke sorot kuning spring-pop (3–4 kata per baris).
- `78.5% – 100%`: Zona aman bawah IG Reels / TikTok.

## 2. Prinsip Gerak Karakter Santai & Halus (v2.1 — Bebas Getar)
1. **2-Joint Articulation**: Bahu + Siku + Pergelangan Tangan berputar terpisah sehingga postur dan gestur terlihat luwes alami.
2. **Transisi C2 `smootherstep` (`0.85s`)**: Kecepatan & percepatan 0 di awal dan akhir setiap transisi pose/posisi — mustahil patah atau bergetar.
3. **Gelombang Frekuensi Rendah Murni**: Napas (`1.65 rad/s`), ayunan badan (`0.85 rad/s`), dan gestur tangan (`1.85 rad/s`) bergerak rileks tanpa lonjakan `abs(sin)` maupun noise VO 30Hz.
4. **Lip-Sync & Kehadiran Bicara Tersaring Low-Pass**: Hanya mulut yang mengikuti `getSmoothSpeech` (filter Gaussian `±85ms`), sementara badan hanya merespons `getSpeakingPresence` (`±360ms`).
5. **Ritme Tenang**: Cukup **1–2 pergantian pose** per adegan (tahan tiap pose 2.5–4 detik) agar penonton fokus pada isi materi & animasi UI interaktif.

## 3. Motion Graphic Hyper-Interaktif (v2.0)
- Setiap tombol yang diklik didahului lintasan kursor **Bézier melengkung**, *hover glow*, *press squash*, dan gelombang **ripple**.
- Drag-and-drop video menampilkan file yang digeret kursor langsung ke dropzone lalu dipindai **sinar laser biru**.
- Input teks diketik secara *live* (*typewriter* + kursor berkedip), audio bar menampilkan **7 batang equalizer menari mengikuti suara VO**, dan setiap penyelesaian tahap memicu **konfeti/kilau partikel** + SFX `chime`/`sparkle`.
