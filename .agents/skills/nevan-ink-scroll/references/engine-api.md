# ⚙️ Engine API — `nevan-ink-scroll` (`src/episode.js`)

## Struktur `window.EPISODE`
```js
window.EPISODE = {
  duration: 42.0,              // Samakan persis dengan durasi VO (detik)
  handle: '@nevanmotion',      // Watermark bawah tengah
  sealChar: 'N',               // 1 huruf putih di dalam cap stempel merah Hanko
  captionMaxWords: 1,          // 1 kata tajam per beat (atau 2 kata)
  paperGrainOpacity: 0.36,     // Intensitas serat kertas Xuan antik (0.0 - 0.6)
  highlightWords: ['pemburu', 'panjat', 'pelanduk', 'langit', 'merinding', 'antu'],
  scenes: [ /* ... */ ],
};
```

---

## Properti Tiap Adegan (`scenes[]`)
| Properti | Tipe | Fungsi |
| :--- | :--- | :--- |
| `id` | `string` | ID unik adegan (dipakai untuk audit & YouTube chapters) |
| `start`, `end` | `number` | Waktu mulai & selesai adegan (detik) |
| `image` | `string` | Path lukisan tinta Sumi-e (misal `'assets/scene1_tree.jpg'`) |
| `preset` | `string` | Fallback prosedural offline: `'jungleTree'`, `'bloodMoon'`, `'moonSilhouette'` |
| `transition` | `string` | `'inkBleed'` (default, tinta meresap organik!), `'brushSweep'`, `'scrollPan'`, `'crossfade'`, `'cut'` |
| `transitionDur` | `number` | Durasi transisi (detik, default `0.65`) |
| `zoomFrom`, `zoomTo` | `number` | Skala zoom halus (`1.02` → `1.14`) |
| `panFromX`, `panToX`, `panFromY`, `panToY` | `number` | Geser gulungan horizontal/vertikal (misal `panFromY: 0.07, panToY: -0.07` untuk pan ke atas batang pohon!) |
| `focusX`, `focusY` | `number` | Titik fokus zoom (`0.5, 0.5` = tengah) |
| `tag` | `string` | Tier 1 HUD: label kategori berkuas **merah vermilion** (misal `'PANTANGAN'`, `'MITOS MELAYU'`, `'KUTUKAN'`) |
| `title` | `string` | Tier 2 HUD: judul utama berkuas **tinta hitam kering** (misal `'Jangan Panjat Pohon'`, `'Hantu Pemburu'`) |
| `sub` | `string` | Tier 3 HUD: catatan ringkas putih ber-halo gelap (misal `'dicatat Skeat, 1900'`) |
| `beats` | `array` | Ganti HUD kiri atas di tengah adegan: `[{ at: 3.5, tag: 'KUTUKAN', title: 'Menatap Langit', sub: 'sampai tak bisa menunduk' }]` |
| `inkMist` | `boolean` | Kabut cat air abu-abu/krem mengalir (default `true`) |
| `mistAlpha` | `number` | Kepekatan kabut tinta (`0.14` – `0.28`) |
| `inkSpecks` | `boolean` | Bercak tinta melayang halus (default `true`) |
| `fallingLeaves` | `boolean` | Daun kuas tinta hitam gugur perlahan |
| `crimsonLeaves` | `boolean` | Tambahkan beberapa helai daun kuas **merah vermilion** gugur dramatis |
| `sfx` | `array` | Cue SFX tambahan: `[{ at: 1.0, type: 'gong', vol: 0.55 }]` (`brush`, `inkdrop`, `gong`, `wind`, `drum`) |
