# 🎨 Art Prompt Guide — Konsistensi Lukisan Tinta Sumi-e (`nevan-ink-scroll`)

Agar seluruh episode tampak seperti **satu gulungan naskah lukisan tinta kuno yang dilukis oleh satu empu**, tempelkan **Style Anchor** yang sama persis di setiap pemanggilan `image-generator`!

---

## 1. Style Anchor Wajib (Tempel di Setiap Prompt)
```text
Traditional Asian & Nusantara Sumi-e monochrome ink wash and expressive watercolor painting on warm aged cream Xuan rice paper (#E6E1D3), vertical 9:16 portrait scroll composition. Hand-painted charcoal black and diluted grey ink washes, delicate wet-on-wet atmospheric mist blooms, expressive calligraphy dry-brush foliage and figure outlines, subtle organic ink splatters and vintage paper fiber grain. Strictly monochrome black/grey/sepia ink on aged beige parchment (NO full color unless a single selective muted crimson vermilion accent is explicitly specified). Strictly NO text, NO calligraphy letters, NO signatures, NO red stamps, NO watermarks, NO borders. Leave breathing space in the upper-left corner for clean title overlays.
```
*(Untuk format `16:9`, ubah `vertical 9:16 portrait scroll composition` menjadi `widescreen 16:9 horizontal scroll painting`.)*

---

## 2. Aturan Emas Aksen Merah Vermilion Selektif
Jangan mewarnai seluruh gambar! Kekuatan estetika Sumi-e terletak pada **95% monokrom tinta hitam-abu di atas kertas krem antik + 5% aksen merah vermilion (`#A82624`) hanya di 2–3 adegan paling ikonik**:
- Adegan biasa (hutan, desa panggung, perburuan, kabut): **100% monokrom tinta hitam & sepia di atas kertas beras**.
- Adegan klimaks/simbolis:
  - **Bulan Darah**: *"a single large muted crimson-vermilion red blood moon glowing dimly behind monochrome charcoal ink clouds and black silhouetted hounds"*
  - **Simbol Kutukan / Tragedi**: *"a single vivid deep-crimson red sprout of three leaves growing poetically from the closed lips of the monochrome ink portrait"*
  - **Tokoh Sentral**: *"only a subtle dark-crimson woven headband accent on the monochrome ink hunter"*

---

## 3. Variasi Framing Sinematik Antar Adegan
Supaya ritme visual terasa seperti film gulungan klasik, selang-selingkan jenis shot:
1. **Tall Vertical Establishing Shot** (pohon beringin raksasa + siluet anjing di akar — cocok untuk `panFromY: 0.08 → panToY: -0.08` menyusuri batang pohon ke atas!)
2. **Medium Narrative Shot** (rumah panggung kayu + dua tokoh berdialog di tengah kabut tipis)
3. **Close-Up Expression / Motif** (wajah tokoh + makhluk/simbol yang dicari)
4. **Wide Atmospheric Landscape** (lembah hutan berkabut & sungai pedalaman)
5. **Symbolic Mythic Shot** (bulan darah raksasa + kawanan bayangan melompat ke langit)
6. **Extreme Poetic Close-Up** (wajah tenang menengadah ke langit dengan aksen merah tunggal)
7. **Full-Moon Epilogue Silhouette** (bulan purnama putih dilingkari sapuan awan tinta gelap + siluet pemburu di atas desa panggung)
