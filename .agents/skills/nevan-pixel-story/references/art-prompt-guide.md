# 🎨 Art Prompt Guide — Konsistensi 16-Bit Cozy Anime Pixel Art (`nevan-pixel-story`)

Agar setiap adegan dalam satu video terlihat seperti **satu episode anime game indie 16-bit yang kohesif** (seperti gaya `@beginistudio`), kunci **Style Anchor** dan **Character Bible** yang sama persis di setiap pemanggilan `image-generator`!

---

## 1. Style Anchor Wajib (Tempel di Setiap Prompt)
```text
Cozy 16-bit Japanese indie game anime pixel art illustration, vertical 9:16 portrait composition, authentic chunky square pixel grid with crisp dark indigo-black pixel outlines, soft muted twilight palette (deep midnight indigo, dusty plum, lavender pastel, warm amber accents, glowing pale cyan screen light), expressive pixel anime eyes, nostalgic lo-fi late-night atmosphere. Strictly NO text, NO captions, NO watermarks, NO UI boxes, NO speech bubbles inside the image. Leave dark clean negative space in the upper 24% of the frame for retro HUD overlays and keep the main subject framed cleanly in the middle 30%–78% vertical area.
```
*(Untuk format `16:9`, ganti `vertical 9:16 portrait composition` menjadi `widescreen 16:9 horizontal composition` dan `upper 24%` menjadi `upper-left corner`.)*

---

## 2. Character Bible (Kunci Protagonis yang Sama di Semua Adegan!)
Definisikan 1 protagonis tetap untuk episode tersebut dan ulangi deskripsinya persis di setiap prompt adegan:
- **Contoh Protagonis Default (Relatable Midnight Overthinker)**:
  > *"a relatable young Asian woman in her early 20s with a neat chin-length black bob haircut with light bangs, wearing an oversized soft pastel lavender-purple hoodie with white drawstrings and casual grey lounge pants"*

---

## 3. Teknik Multi-Frame Expression Swap (`frames[]`)
Kunci mengapa video pixel art terasa **hidup & sinematik** adalah perubahan ekspresi mendadak di satu lokasi yang sama:
- **Adegan 1 (Kamar Malam + HP)**:
  - `scene1_calm.jpg`: Berbaring santai di kasur sambil mengangkat HP, mata rileks, cahaya cyan layar HP memantul di wajah.
  - `scene1_shock.jpg`: Kamera sama, namun mata melebar kaget dan mulut sedikit terbuka kaget menatap layar HP!
- **Adegan 2 (Eksperimen Lab Retro)**:
  - `scene2_lab_setup.jpg`: Duduk di kursi lab psikologi retro dengan kabel sensor di lengan, peneliti berjas putih berdiri di depan tombol merah besar.
- **Adegan 3 (Perbandingan Stres 2 Subjek Lab)**:
  - `scene3_lab_compare.jpg`: Di depan monitor gelombang CRT hijau-teal dan dua lampu gantung (kiri lampu merah menyala, kanan lampu putih), bapak paruh baya bersweater hijau duduk santai di kiri, sementara gadis berhoodie lavender duduk di kanan gemetar panik mata merem rapat dan gigi terkatup!
- **Adegan 4 (Otak Benci Digantung)**:
  - `scene4_bed_side.jpg`: Tengkurap santai di kasur memandangi HP di malam hari.
  - `scene4_bed_melt.jpg`: Posisi sama di kasur namun tubuhnya lemas meleleh merosot ke kasur sambil tetap menatap layar HP yang menyala cyan!
- **Adegan 5 (Ending Deadpan + Layar Padam)**:
  - `scene5_bed_tired.jpg`: Duduk tegak bersandar di kepala ranjang tengah malam, tatapan datar lelah menatap layar HP di tangan, gorden ungu dan jendela kota malam di kiri.

---

## 4. Tips Teknis Pengelolaan Aset
1. Generate semua gambar adegan secara **paralel** memakai subagent `image-generator` agar cepat.
2. Salin gambar hasil dari folder artifact ke `<folder-episode>/assets/scene1_calm.jpg`, dst.
3. Engine `ps-fx.js` otomatis merender gambar dengan `imageSmoothingEnabled = false` agar ketajaman piksel tetap renyah tanpa blur!
