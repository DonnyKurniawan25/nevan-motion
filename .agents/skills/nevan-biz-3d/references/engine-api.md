# ⚙️ Engine API — `nevan-biz-3d` (`src/episode.js`)

## Struktur `window.EPISODE`
```js
window.EPISODE = {
  duration: 48.0,
  handle: '@nevanmotion',
  brandBadge: 'nevan biz',        // Badge kecil pojok kanan atas
  captionMaxWords: 3,             // 2–3 kata per grup karaoke
  highlightWords: ['800', '16', '24', '48', 'juta', 'pas', 'selamat'],
  worldConfig: {
    buildingLabel: 'KOS PUTRA',
    landmarkLabel: 'KAMPUS',
    kioskLabel: 'LAUNDRY KOIN',
    shopCounterLabel: 'LAUNDRY',
    scaleLeftLabel: 'BIAYA 24',
    scaleRightLabel: 'OMZET 24',
  },
  scenes: [ /* ... */ ],
};
```

---

## 3 Dunia 3D (`scene.world`) & Propertinya

### 1. `world: 'town'` — Diorama Kota & Bangunan 3D
| Properti | Tipe | Fungsi |
| :--- | :--- | :--- |
| `floors` | `1 \| 2` | Jumlah lantai bangunan utama |
| `upgradeFloor2At` | `number` | Waktu lokal (detik) saat lantai 2 muncul membesar secara pegas! |
| `cutaway` | `boolean` | Tampilkan denah potong atas berisi 8 kamar mini ber-AC & penghuni clay |
| `showCrowd` | `boolean` | Tampilkan kerumunan karakter clay antre di depan gedung |
| `showMotorcycles` | `boolean` | Tampilkan deretan 8 motor mini warna-warni di depan pagar |
| `showCanopy` | `boolean` | Tampilkan kanopi parkir biru transparan |
| `showKiosk` | `boolean` | Tampilkan kios samping (misal `LAUNDRY KOIN`) lengkap dengan 3 mesin cuci berputar |
| `kioskPopAt` | `number` | Waktu lokal saat kios muncul memantul (`easeOutBack`) |
| `celebrate` | `boolean` | Tampilkan 3 karakter clay chibi melompat bersorak di depan bangunan! |

### 2. `world: 'shop'` — Interior Toko UMKM & Karakter Clay-Toy
| Properti | Tipe | Fungsi |
| :--- | :--- | :--- |
| `staffAction` | `'idle' \| 'talk' \| 'cheer'` | Animasi penjaga toko bertopi merah di balik meja kasir |
| `customerAction` | `'idle' \| 'talk'` | Animasi pelanggan bertopi biru di depan kasir |
| `bubbles` | `array` | Balon dialog melayang: `[{ at: 0.4, text: 'Kemeja saya 6, kok tinggal 5, Kak?', x: 0.5, y: 0.24 }]` |
| `featurePill` | `object` | Pil fitur hijau di atas: `{ at: 0.3, text: 'Status cucian' }` |
| `phoneMockup` | `object` | Mockup smartphone modern naik dari bawah (`type: 'statusTimeline' \| 'dashboardList'`) |

### 3. `world: 'mathStudio'` — Studio Matematika Keuangan 3D
| Properti | Tipe | Fungsi |
| :--- | :--- | :--- |
| `mathMode` | `string` | `'revenueSlice'` (pisau potong balok emas), `'balanceScale'` (timbangan 3D), `'roiTimeline'` (bar 5 tahun), `'mysteryCubes'` (3 kubus `[?]`) |
| `slices` | `array` | Jadwal potongan pisau 3D: `[{ at: 0.8 }, { at: 2.0 }, { at: 3.2 }]` |
| `balanceAt` | `number` | Waktu lokal saat balok kanan jatuh dan timbangan 3D menjadi rata! |
| `mathBadge` | `object` | Badge callout besar di tengah: `{ at: 1.5, text: 'PAS!', y: 0.42 }` |

### Overlay UI Universal (Bisa Dipakai di Semua Dunia!)
- **`ledgerCard`**: Kartu breakdown keuangan putih berbingkai navy di bagian atas:
  ```js
  ledgerCard: {
    title: 'HITUNGAN 1 BULAN',
    footnote: 'Ilustrasi, angka tiap daerah beda',
    rows: [
      { at: 0.0, label: 'Omzet', value: 'Rp48 juta' },
      { at: 0.8, label: 'Listrik + air', value: '- Rp8 juta' },
      { at: 2.0, label: 'Penjaga + kebersihan', value: '- Rp4 juta' },
      { at: 3.4, label: 'BERSIH', value: 'Rp24 juta', isTotal: true },
    ],
  }
  ```
- **`ctaBanner`**: Tombol hijau CTA di penutup (`{ at: 0.3, sub: 'Mau coba gratis?', text: 'Komen CUCI' }`).
- **`camFrom` / `camTo` / `lookFrom` / `lookTo`**: Posisi & target kamera Three.js `[x, y, z]` untuk transisi orbit/zoom halus sepanjang adegan!
