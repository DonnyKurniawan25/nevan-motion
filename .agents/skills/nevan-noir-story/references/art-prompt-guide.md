# Panduan Prompt Ilustrasi Komik Gelap Konsisten (`nevan-noir-story`)

Untuk hasil maksimal setara *motion comic* viral, gunakan `image-generator` (atau generator gambar AI pilihanmu) dengan **Master Style Lock** yang sama untuk semua adegan, lalu simpan di `<folder-episode>/assets/scene1.png`, `scene2.png`, dst., dan panggil lewat `image: 'assets/scene1.png'` di `src/episode.js`!

## Master Style Lock (Wajib Konsisten di Semua Adegan)
```text
Cel-shaded dark ink Indonesian folklore graphic novel illustration, vertical 9:16 portrait composition.
Clean crisp dark charcoal ink outlines, moody midnight indigo-teal and slate-blue shadows (#0B131B to #233847) contrasted against warm glowing amber kerosene oil lamp light (#FFB347).
Atmospheric subtle midnight mist, rich hand-drawn comic wood grain and woven bamboo textures, dramatic chiaroscuro lighting.
Leave clean dark shadowy negative space in the top 22% for editorial title overlay and keep lower-center unobstructed for bold subtitles.
STRICTLY NO text, NO letters, NO speech bubbles, NO watermarks, NO UI frames.
```

## Tips Koreografi Setelah Gambar Masuk ke `assets/`
1. Pasang `image: 'assets/scene1.png'` di objek adegan `src/episode.js`.
2. Tambahkan `lights: [{ x: 0.34, y: 0.56, r: 0.26 }]` tepat di koordinat lampu minyak/lilin pada gambar agar engine `ns-fx.js` menambahkan **kedipan cahaya lampu minyak 60fps hidup** tepat di titik tersebut!
3. Atur `zoomFrom: 1.02`, `zoomTo: 1.12`, `fog: 0.85`, `fireflies: true`, dan `beats: [...]` tiap 2,5–4 detik untuk retensi maksimal.
4. Jika tidak ingin generate gambar eksternal, cukup hapus properti `image` dan gunakan salah satu dari 8 latar prosedural bawaan (`scene: 'bedroomMoonlight' | 'villageNight' | 'bambooCorridor' | 'banyanShrine' | 'dimTableDeal' | 'lockedDoorChest' | 'vanityMirrorCrab' | 'floorMirrorCoins'`).
