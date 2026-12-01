# Panduan Penulisan Naskah VO Khusus ElevenLabs v4 (`nevan-motion-3d`)

Aturan penulisan naskah bahasa Indonesia santai agar hasil suara ElevenLabs v4 terdengar alami, ekspresif, tidak robotik, dan pas dengan ritme motion graphic 3D.

## 1. Aturan Tag Audio ElevenLabs v4
- **JANGAN pakai tag SSML lama** seperti `<break time="1.0s"/>` — di ElevenLabs v4 tag SSML tidak didukung dan bisa terbaca atau merusak ritme.
- **Gunakan Audio Tags bahasa alami di dalam kurung siku `[...]` secara hemat** (maksimal 1 tag per paragraf/pergantian topik agar suara tetap stabil):
  - Jeda: `[short pause]`, `[pause]`, `[long pause]` (pakai `[pause]` saat ganti adegan atau setelah *hook*!).
  - Nuansa suara santai: `[warmly]`, `[conversational]`, `[friendly]`, `[excited]`, `[chuckles]`.
- **Gunakan tanda baca alami**:
  - Koma (`,`) dan titik (`.`) untuk napas normal.
  - Elipsis (`...`) untuk jeda santai saat berpikir/bercerita.
  - Em-dash (`—`) untuk belokan kalimat yang akrab.
  - Huruf KAPITAL pada 1 kata penekanan penting saja (mis. `OTOMATIS`, `MAU`).

## 2. Target Jumlah Kata & Durasi (Tempo Santai ~125–140 Kata/Menit)
| Target Durasi Video | Jumlah Kata Ideal | Jumlah Adegan 3D |
|---|---|---|
| `0:45 – 1:00` (Short cepat) | `105 – 135 kata` | 6–8 adegan |
| `1:30 – 2:00` (Explainer santai) | `205 – 250 kata` | 9–12 adegan |

## 3. Pisahkan File Naskah ElevenLabs & Caption
- Simpan versi bertag untuk di-copy ke ElevenLabs di `naskah-elevenlabs-v4.txt`.
- Simpan versi bersih (tanpa `[tag]`) di `naskah-caption.txt` — walaupun `align_whisper.py` juga otomatis membuang `[tag]` saat menyelaraskan caption!
