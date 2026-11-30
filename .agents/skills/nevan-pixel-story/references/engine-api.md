# ⚙️ Engine API — `nevan-pixel-story` (`src/episode.js`)

## Struktur `window.EPISODE`
```js
window.EPISODE = {
  duration: 24.5,              // Durasi total (detik, samakan dengan durasi VO)
  handle: '@nevanmotion',      // Watermark kecil di tengah bawah
  captionMaxWords: 1,          // 1 = punchy word-by-word (khas viral pixel), 2 = maks 2 kata
  scanlineOpacity: 0.04,       // Intensitas garis CRT halus (0 untuk mati)
  highlightWords: ['p', 'london', 'stres', 'pasti', 'nggak', 'jangan'],
  scenes: [ /* ... */ ],
};
```

---

## Properti Tiap Adegan (`scenes[]`)
| Properti | Tipe | Fungsi |
| :--- | :--- | :--- |
| `id` | `string` | ID unik adegan (dipakai untuk audit & YouTube chapters) |
| `start`, `end` | `number` | Waktu mulai & selesai adegan (detik) |
| `image` | `string` | Path gambar pixel art statis (misal `'assets/scene2.jpg'`) |
| `frames` | `array` | Daftar pergantian frame/ekspresi dalam 1 adegan: `[{ at: 0, image: 'assets/s1_a.jpg' }, { at: 1.1, image: 'assets/s1_b.jpg', zoomMul: 1.12, focusY: 0.45 }]` |
| `preset` | `string` | Fallback pixel art offline jika tanpa gambar: `'bedroomPhone'`, `'labExperiment'`, `'deskLateNight'` |
| `transition` | `string` | `'cut'` (default, tajam khas anime), `'crossfade'`, `'pixelWipe'`, `'flashDim'` |
| `transitionDur` | `number` | Durasi transisi (detik, default `0.28` untuk non-cut) |
| `zoomFrom`, `zoomTo` | `number` | Zoom Ken Burns halus (misal `1.0` -> `1.26` untuk zoom dramatis ke wajah kaget) |
| `panFromX`, `panToX`, `panFromY`, `panToY` | `number` | Geser kamera relatif terhadap lebar/tinggi kanvas (misal `-0.02` -> `0.02`) |
| `focusX`, `focusY` | `number` | Titik fokus zoom (`0.5, 0.5` = tengah; `0.48, 0.42` = fokus ke wajah) |
| `eyebrow` | `string` | Baris 1 HUD retro pixel kiri atas (kecil putih, misal `'LAST SEEN: ONLINE'`) |
| `headline` | `string` | Baris 2 HUD retro pixel kiri atas (besar tebal putih, misal `'23:47'`, `'2016'`) |
| `sub` | `string` | Baris 3 HUD retro pixel kiri atas (kecil kuning, misal `'1 pesan baru'`) |
| `typingDots` | `boolean` | Jika `true`, mengganti `headline` dengan 3 kotak titik pixel berkedip (`▪ ▪ ▪`) |
| `counter` | `object` | Animasi angka naik di `headline`: `{ from: 22, to: 50, suffix: '%', startAt: 0.2, endAt: 1.5 }` |
| `beats` | `array` | Ganti HUD kiri atas di tengah adegan: `[{ at: 1.4, headline: '50%', sub: 'paling bikin stres' }]` |
| `notification` | `object` | Kartu notifikasi chat modern melayang: `{ at: 0.15, sender: 'Dia', message: 'P', time: 'sekarang', sfx: 'notif' }` |
| `phoneGlow` | `object` | Cahaya cyan layar HP: `{ x: 0.55, y: 0.45, r: 0.28, color: '125, 240, 255', alpha: 0.35 }` |
| `lamps` | `array` | Lampu gantung berpendar: `[{ x: 0.34, y: 0.34, r: 0.18, color: '245, 70, 70', alpha: 0.48 }]` |
| `pixelLoader` | `object` | Ikon loading pixel berputar 8-segmen: `{ x: 0.72, y: 0.39, r: 26, at: 0.4 }` |
| `sweatDrop` | `object` | Tetesan keringat pixel cyan meluncur: `{ x: 0.32, y: 0.44, at: 1.2, px: 9 }` |
| `stressLines` | `object` | Garis zig-zag getar panik kiri-kanan karakter: `{ x: 0.72, y: 0.54, rx: 0.15, ry: 0.08, at: 0.3 }` |
| `stressShake` | `object` | Getaran kamera mikro saat momen tegang: `{ at: 0.5, amp: 2.2 }` |
| `typingBubble` | `object` | Gelembung chat pixel dengan 3 titik memantul: `{ x: 0.32, y: 0.62, at: 0.2, px: 8 }` |
| `sparkZap` | `object` | Kilatan listrik 8-bit singkat: `{ x: 0.55, y: 0.56, at: 1.0, dur: 0.45 }` |
| `screenOffAt` | `number` | Waktu lokal saat layar HP & ruangan meredup dramatis (otomatis memicu SFX `poweroff`) |
| `sfx` | `array` | Cue SFX manual tambahan: `[{ at: 0.8, type: 'zap', vol: 0.42 }]` (`notif`, `pop`, `tick`, `zap`, `stress`, `whoosh`, `poweroff`) |
