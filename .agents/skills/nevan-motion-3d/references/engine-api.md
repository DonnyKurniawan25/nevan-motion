# Engine API Reference v3.2 (Dual Mode) — `nevan-motion-3d`

Semua file episode berpusat di `src/config.js`, `src/words.js`, dan `src/episode.js`. Mesin animasi 100% deterministik via `FILM.seek(t)`.

## 0. Dual Mode Visual (`EPISODE_CONFIG.mode`)
- `'character'` *(default)* — Menampilkan presenter karakter 3D Voxel Chibi wajah muda ekspresif di tengah-bawah + UI interaktif di zona atas (`y <= 960px`).
- `'motion-only'` — Menghilangkan karakter 3D dan mengubah seluruh panggung tengah (`y = 298..1366px`) menjadi **Pure 3D Motion Graphic** dengan:
  - `scene.headline` — Kartu judul kinetik (`{ eyebrow, title, accent, sub, dark? }`) di atas widget.
  - Efek **3D Perspective Tilt** halus pada widget utama mengikuti arah kursor & ritme VO.
  - `scene.highlights` — 2–3 sub-kartu penjelas interaktif (`[{ icon, title, sub, at }]`) di bawah widget.
  - `scene.stepTrack` — Peta progres langkah (`{ current: 1..5, labels: [...] }`).
  - Aksen geometris 3D melayang di latar studio + **Tablet 3D terpusat** (pada `tabletShowcase`).

## 1. Daftar 16 Pose Karakter 2-Sendi (`char.pose` — khusus mode `character`) & Jalan Kiri-Kanan
| Pose | Karakteristik Gestur 2-Sendi & Interaksi UI |
|---|---|
| `idle` | Berdiri rileks dengan siku sedikit menekuk & napas lembut |
| `explain` | Gestur presenter dua tangan membuka bergantian melengkung halus |
| `presentLeft` | **BARU!** Tangan kiri menyapu naik menunjuk sisi kiri UI (cocok saat berdiri di kanan!) |
| `taDa` | **BARU!** Kedua lengan terbuka lebar penuh semangat saat momen *reveal* / hasil jadi |
| `think` | Tangan kanan mendekati dagu, kepala miring, mata melirik atas |
| `doubleThumbs` | Dua tangan terangkat antusias menghadap penonton |
| `typing` | Mengetik santai dengan siku tertekuk di atas laptop 3D |
| `welcome` | Kedua tangan terbuka lebar menyambut penonton |
| `pointUp` | Tangan kanan menunjuk & menyapu mengikuti kartu/kursor UI di atas |
| `pointLeft` / `pointRight` | Menunjuk ke kiri/kanan + pupil melirik ke arah target |
| `wave` | Melambai ceria dengan ayunan siku & pergelangan tangan |
| `celebrate` | Kedua tangan terangkat gembira + apungan halus |
| `holdPhone` | Memegang ponsel menyala di tangan kanan sambil melirik layar |
| `presentBoard` | Mempersilakan melihat papan 3D di belakang kanan |
| `peekTablet` | Mengintip ceria di samping kiri Tablet 3D raksasa |

**8 Ekspresi Wajah Muda (`char.mood` — otomatis bereaksi ke UI saat `reactToUI !== false`)**:
`neutral`, `smile`, `happy` (`^ ^`), `excited` (mata bintang berkilau!), `wink` (kedip satu mata ramah!), `curious`, `focused`, `surprised`.

**Animasi Berjalan Kiri ↔ Kanan**: Cukup ubah nilai `x` di `char.keyframes` (mis. `{ t: 2.2, dur: 1.25, x: 0.45, pose: 'presentLeft' }`) — mesin otomatis menggerakkan langkah kaki, ayunan tangan, dan arah hadap badan secara C2-smooth!

## 2. Daftar 9 Studio 3D Hidup (`scene.env`)
1. `studioDesk` — Meja oak + laptop 3D bercahaya + tanaman voxel bergoyang
2. `studioWhiteboard` — Studio cerah + easel media meluncur masuk
3. `nightCoding` — Studio malam + monitor timeline aktif dengan clip highlight
4. `creativeBoard` — Papan konten dengan kotak palet warna melompat bergantian
5. `portfolioStand` — Papan display tripod grid 6 kartu portofolio
6. `nightCity` — Gedung kota malam + bokeh berdenyut reaktif terhadap VO
7. `dashboardDesk` — Papan daftar + 3 balok kaca 3D bergerak seperti equalizer VO
8. `tabletShowcase` — Tablet 3D raksasa di depan + sapuan kilau kaca diagonal
9. `skyCityCTA` — Langit biru + gedung kaca 3D + awan voxel melayang

## 3. Daftar 10 Widget UI 2D Hyper-Interaktif (`scene.ui.type`)
1. `rejectionCards` — 3 kartu pop-in + stempel `✕` goyang + coretan merah + hero badge bersinar & konfeti
2. `checklistCard` — Kartu checklist + progress bar atas + counter `1/4..4/4` + sorotan hijau + konfeti
3. `installerWidget` — Jendela macOS + kursor Bézier multi-klik + hover/ripple + shimmer progress + konfeti
4. `dropzoneAnalyzer` — **Drag-and-drop file/folder nyata oleh kursor** (`dropHint`, `dragIcon`, `fileLabel`) + **laser scan biru** + chip tools + banner sukses + konfeti
5. `skillBuilderWidget` — **Typewriter live input** + kursor Bézier multi-klik melewati alur langkah + konfeti
6. `darkGlassAudioPanel` — Panel dark glass + **7 batang equalizer reaktif suara VO** + kursor menggeret chip `vo.wav` + konfeti
7. `renderDashboardWidget` — **Typewriter command** + kursor klik + **counter frame berjalan** + ikon berputar + kartu hasil + konfeti
8. `ctaFloatingCard` — Mini preview melayang + kartu CTA diklik kursor (`clickAt`) + gelembung reaksi (`✨🚀🔥`) + konfeti
9. `workflowDiagram` — **BARU v3.2!** Pipeline 4-node interaktif (`nodes: [{ num, icon, title, sub, badge, at }]`) terhubung **jalur sinar SVG putus-putus mengalir**, kursor menyapu tiap node, banner ringkasan (`summaryText`, `doneAt`), & konfeti
10. `bentoShowcase` — **BARU v3.2!** Grid Bento modern (`tiles: [{ wide?, icon, title, sub, badge?, viz: 'wave'|'counter'|'bars'|'chips'|'check', at }]`) dengan mini-visualisasi hidup reaktif VO & kursor
11. `none` — Tanpa overlay tengah (khusus `tabletShowcase`; di mode `motion-only`, `headline`, `highlights`, & `stepTrack` tetap tampil mengapit Tablet 3D di tengah!).

**Daftar Ikon SVG (`icon`)**: `cube`, `ae`, `sparkle`, `code`, `sun`, `mic`, `wave`, `user`, `clapper`, `antigravity`, `folder`, `cpu`, `layers`, `bolt`, `rocket`, `check`.

## 4. 6 Transisi Adegan Broadcast (`scene.transition`)
Tambahkan `transition` pada objek adegan (atau kosongkan untuk rotasi otomatis):
- `swishRight` / `swishLeft` — Pita kaca 3-lapis menyapu miring + whip-pan kamera 3D
- `splitCurtain` — Dua panel kaca diagonal menutup & membuka ke studio baru
- `zoomDive` — Kamera 3D menukik masuk + pendaran cahaya radial (*light bloom*)
- `irisCircle` — Portal lingkaran modern dengan cincin aksen kuning bercahaya
- `liftReveal` — Tirai vertikal elegan naik + kamera crane 3D

## 5. Bank SFX Prosedural (`sfx[].name`)
`pop`, `click`, `whoosh`, `ding`, `chime`, `drop`, `tick`, `sparkle`.
