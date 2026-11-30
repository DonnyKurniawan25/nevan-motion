# Engine API Reference v1.0 — `nevan-popup-book`

## 1. Struktur Halaman Buku (`EPISODE_DATA.pages[]`)
Setiap elemen dalam `pages[]` mewakili 1 bentangan halaman buku pop-up 3D. Perpindahan antar 2 halaman otomatis memicu:
1. Seluruh cutout halaman lama melipat rata ke kertas (`foldDown`) + SFX `paperFold`
2. Kamera terangkat lembut (*crane-up*) + lembar kertas 3D melengkung membalik 180° dari kanan ke kiri + SFX `pageFlip`
3. Cutout halaman baru berdiri tegak bergantian (`cardstockPop`) sesuai `at` masing-masing!

```js
{
  id: 'bab1',
  start: 0.0,
  end: 10.5,
  mood: 'night',             // 'night' | 'day' | 'rain' | 'sunset' | 'warmStudio'
  weather: 'fireflies',      // opsional: 'none' | 'rain' | 'storm' | 'fireflies' | 'dust'
  chapter: '15 JUNI 1908 · 55 VS 17 DALAM GELAP',
  chapterColor: '#dc2626',   // warna garis vertikal aksen badge bab
  lightsOutAt: 8.2,          // opsional: detik lokal saat semua lentera padam & adegan menjadi gelap!
  camera: { z: 9.8, y: 2.95, lookY: 1.38, zoomDelta: -0.55 }, // opsional
  cutouts: [ ... ],
}
```

## 2. Daftar 19+ Aset Die-Cut Paper Cutout (`cutouts[].type`)
Semua properti umum cutout: `{ type, x, y, z, height, width?, rotY?, at, foldDur?, foldDir?, sway? }`.

| Kategori | `type` & Properti Khusus |
|---|---|
| **Lanskap** | `hills` (`color`, `color2`), `mountain` (`color`, `highlight`), `bush` (`color`, `color2`) |
| **Pohon** | `palmTree` (`trunkColor`, `leafColor`), `pineTree` (`trunkColor`, `leafColor`) |
| **Arsitektur** | `rumahGadang` (`roofColor`, `wallColor`, `windowLit`), `fortress` (`color`, `flagColors`, `windowLit`), `villageHouse` (`wallColor`, `roofColor`), `mosque` (`wallColor`, `domeColor`), `citySkyline` (`color`, `windowLit`), `ship` (`hullColor`, `sailColor`) |
| **Cahaya & Api** | `lantern` (`lit`, `lightIntensity`, `lightDistance` — otomatis memasang 3D PointLight hangat + halo, padam saat `lightsOutAt`!), `campfire` |
| **Kartu Dokumen** | `decreeCard` / `infoCard` (`title`, `subtitle`, `detail`, `bg`, `accent` — kertas perkamen bersegel lilin merah!) |
| **Tokoh & Massa** | `heroFemale` (`scarfColor`, `dressColor`, `prop: 'blade'|'baby'|'none'`, `mood: 'firm'|'sad'`), `heroMale` (`coatColor`, `hatColor`, `bandaged: true|false`), `soldier` (`uniformColor`, `helmetColor`), `crowdSilhouette` (`count: 2..5`, `armed: true|false`, `color`) |
| **Kustom Bebas** | Berikan callback `draw(ctx, w, h, spec)` + `canvasSize: [w, h]` — otomatis dibungkus tepi putih die-cut & serat kertas! |

## 3. Koordinat Panggung Buku 3D
- Lebar bentangan buku: `x ∈ [-5.3, +5.3]` (lipatan tengah *spine* tepat di `x = 0`)
- Kedalaman lantai buku: `z ∈ [-2.8, +2.6]` (`-2.8` tepat di depan dinding langit; `+2.0` paling dekat kamera)
- Aturan tata lapis (`z`) agar bayangan & perspektif rapi:
  - Lapis belakang (bukit/gunung): `z = -2.3 .. -1.9`
  - Lapis menengah-belakang (bangunan/benteng): `z = -1.6 .. -0.9`
  - Lapis menengah (pohon, lentera, kartu dekrit): `z = -0.8 .. 0.1`
  - Lapis depan (tokoh utama, prajurit, siluet massa): `z = +0.2 .. +1.5`

## 4. Bank SFX Fisik Kertas (`sfx[].name`)
`pageFlip`, `paperFold`, `paperPop`, `stamp`, `lanternOff`, `thunder`, `whoosh`.
