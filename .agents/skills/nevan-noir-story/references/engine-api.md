# Engine API Reference v1.0 — `nevan-noir-story`

## 1. Struktur Adegan (`EPISODE_DATA.scenes[]`)
```js
{
  id: 'lorong_sosok',
  start: 10.5,
  end: 21.0,
  scene: 'bambooCorridor',        // Nama latar prosedural bawaan (ATAU pakai `image: 'assets/file.png'`)
  // image: 'assets/lorong.png',  // Opsional: gambar ilustrasi AI kustom (otomatis cover-fit + Ken Burns!)
  transition: 'mistWipe',         // 'crossfade' | 'mistWipe' | 'lampFlicker' | 'darkZoom'
  transDur: 0.65,
  zoomFrom: 1.02,
  zoomTo: 1.13,
  fog: 0.95,                      // 0..1.4 intensitas kabut mengalir
  fireflies: true,
  character: 'spiritChild',       // Opsional: 'spiritChild' | 'shadowEntity' | 'hoodedFigure' (atau `characterImage: 'assets/char.png'`)
  characterAt: 0.25,
  characterX: 0.50,
  characterY: 0.54,
  characterScaleFrom: 0.96,
  characterScaleTo: 1.18,
  beats: [                        // Header 3-baris kiri atas yang berganti dinamis di tengah adegan!
    { at: 0.0, eyebrow: 'SOSOK MISTERIUS', title: 'TUYUL', sub: 'tubuh mungil • mata gelap' },
    { at: 3.4, eyebrow: 'WUJUDNYA', title: 'KEPALA PLONTOS', sub: 'bermata gelap misterius' },
    { at: 6.8, eyebrow: 'WUJUDNYA', title: 'CELANA USANG', sub: 'berkeliaran di malam sunyi' },
  ],
}
```

## 2. Daftar 8 Latar Komik Gelap Bawaan (`scene`)
1. `bedroomMoonlight` — Kamar kayu tradisional, lemari ukir, ranjang kelambu, sinar bulan, lampu minyak
2. `villageNight` — Jalan desa Nusantara berkabut malam, rumah panggung genteng, jendela menyala, pohon kelapa
3. `bambooCorridor` — Lorong bilik bambu gelap perspektif 1-titik + dua lentera gantung kiri-kanan
4. `banyanShrine` — Pohon beringin keramat berakar gantung, batu sesajen, asap dupa mengepul, orang berlutut
5. `dimTableDeal` — Meja uang & koin temaram, lampu minyak, pria cemas, bayangan makhluk raksasa di belakang
6. `lockedDoorChest` — Pintu kayu terkunci gembok, sinar bulan miring di lantai papan, peti uang terbuka
7. `vanityMirrorCrab` — Meja rias cermin antik, lampu minyak hangat, mangkuk kepiting/yuyu, tampah kacang hijau
8. `floorMirrorCoins` — Cermin antik bersandar di lemari ukir dekat koin di lantai papan tersorot bulan

## 3. Karakter Foreground 2.5D (`character` / `characterImage`)
- `spiritChild` — Sosok kecil berkepala plontos, mata gelap cekung, celana usang, aura pucat dingin & gerak napas/kedip halus
- `shadowEntity` — Siluet bayangan tinggi gelap bermata kuning menyala
- `hoodedFigure` — Sosok misterius berjubah gelap
- `characterImage: 'assets/tokoh.png'` — Gambar karakter transparan (PNG) kustom buatan AI, otomatis diberi gerak napas & creep-zoom halus!

## 4. Bank SFX Misteri Prosedural (`sfx[].name`)
`boom`, `whisper`, `chime`, `heartbeat`, `flicker`, `creak`.
