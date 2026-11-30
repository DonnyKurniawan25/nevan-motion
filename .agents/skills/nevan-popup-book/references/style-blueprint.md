# Style Blueprint — Nevan Pop-Up Book 3D (`nevan-popup-book`)

## Prinsip Estetika Diorama Buku Pop-Up Kertas 3D
1. **Material Kertas Matte Taktil**: Semua elemen memiliki tepi putih gading die-cut (`#f2ede2`), bagian belakang karton krem lembut (`#e4dccb`), tekstur serat kertas halus, dan bayangan lembut di atas lantai halaman buku.
2. **Kontras Cahaya Hangat vs Gelap Sinematik**:
   - Adegan malam mengandalkan cahaya lentera emas hangat (`PointLight` `#ffd27a`) di tengah langit malam gelap berbintang — kontras makin terasa saat momen dramatis `lightsOutAt` mematikan lentera!
   - Adegan siang memakai kertas perkamen krem hangat dengan langit pastel kehijauan/biru pudar dan awan die-cut.
   - Adegan hujan memakai palet biru-kelabu badai dengan garis hujan miring 3D dan sorotan lentera tunggal di jendela/beranda.
3. **Ritme Koreografi Lipat & Pop-Up**:
   - Biarkan unsur latar (bukit & bangunan) muncul lebih dulu (`at: 0.2–0.8s`), diikuti kartu dekrit/info atau tokoh utama tepat saat narator menyebutkannya!
   - Gunakan pergantian halaman buku 3D setiap perubahan waktu, lokasi, atau babak cerita (~8–18 detik per halaman).
4. **Tipografi Dokumenter Bersih**:
   - Badge bab pojok kiri atas (gelap transparan + garis vertikal merah/emas) memberi konteks tempat & tahun tanpa mengganggu diorama.
   - Subtitle bawah tipis tanpa kotak putih berat — teks putih hangat + kata aktif menyala emas `#f4c95d` di atas vinyet gelap bawah.
