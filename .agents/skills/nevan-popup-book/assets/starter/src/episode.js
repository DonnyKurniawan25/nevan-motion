/* ============================================================================
   DEMO ORISINAL — Nevan Pop-Up Book 3D v1.0
   Topik: Letusan Gunung Tambora 1815 — Tahun Tanpa Musim Panas
   3 Bab Lengkap: Malam Sumbawa + Gunung Tambora -> Balik Halaman 3D 180° ->
   Debu Melintasi Samudra -> Balik Halaman 3D 180° -> Eropa 1816 Bersalju!
   ============================================================================ */
'use strict';

window.EPISODE_DATA = {
  duration: 30.518,
  pages: [
    // BAB 1 (0.00 - 13.00s): Malam Sumbawa 1815 + Gunung Tambora Meletus + 2 Lentera Hangat!
    {
      id: 'bab1_tambora',
      start: 0.0,
      end: 13.00,
      mood: 'night',
      weather: 'dust',
      chapter: '10 APRIL 1815 · LETUSAN GUNUNG TAMBORA',
      chapterColor: '#ea580c',
      cutouts: [
        { type: 'hills', x: -2.35, z: -2.05, height: 1.65, color: '#2e3834', color2: '#1f2825', at: 0.14 },
        { type: 'hills', x: 2.35, z: -2.05, height: 1.65, color: '#2e3834', color2: '#1f2825', at: 0.22 },
        { type: 'volcano', x: 0.0, z: -1.55, height: 2.75, at: 0.28 },
        { type: 'lantern', x: -1.65, z: -0.80, y: 1.02, height: 0.90, lightIntensity: 2.3, at: 0.45 },
        { type: 'lantern', x: 1.65, z: -0.80, y: 1.02, height: 0.90, lightIntensity: 2.3, at: 0.55 },
        { type: 'villageHouse', x: -2.75, z: -0.35, height: 1.56, wallColor: '#ccb796', roofColor: '#7c3f26', at: 0.72 },
        { type: 'villageHouse', x: 2.75, z: -0.35, height: 1.56, wallColor: '#ccb796', roofColor: '#7c3f26', at: 0.84 },
        { type: 'palmTree', x: -3.80, z: 0.25, height: 2.28, leafColor: '#294033', leafHi: '#395948', at: 0.95 },
        { type: 'palmTree', x: 3.80, z: 0.25, height: 2.28, leafColor: '#294033', leafHi: '#395948', at: 1.08 },
        { type: 'campfire', x: 0.0, z: 0.62, height: 1.05, at: 1.25 },
        { type: 'crowdSilhouette', x: -1.85, z: 0.95, height: 1.28, count: 3, armed: false, at: 1.85 },
        { type: 'crowdSilhouette', x: 1.85, z: 0.95, height: 1.28, count: 3, armed: false, at: 2.05 },
      ],
    },

    // BAB 2 (13.00 - 19.60s): Debu Vulkanik Melintasi Samudra + Kapal Layar + Kartu Fakta TAMBORA 1815!
    {
      id: 'bab2_samudra',
      start: 13.00,
      end: 19.60,
      mood: 'day',
      weather: 'dust',
      chapter: 'ATMOSFER BUMI · DEBU MELINTASI SAMUDRA',
      chapterColor: '#d97706',
      cutouts: [
        { type: 'mountain', x: -2.30, z: -2.10, height: 2.15, color: '#475569', highlight: '#64748b', at: 0.30 },
        { type: 'volcano', x: 2.55, z: -1.80, height: 2.25, at: 0.45 },
        { type: 'ship', x: -1.85, z: -0.25, height: 2.18, hullColor: '#5b3922', sailColor: '#f3ead9', at: 0.68 },
        { type: 'ship', x: 2.55, z: 0.35, height: 1.56, hullColor: '#4a2e1c', sailColor: '#e5dac5', at: 0.95 },
        {
          type: 'infoCard',
          x: 0.32,
          y: 1.32,
          z: -0.62,
          height: 1.70,
          title: 'TAMBORA 1815',
          subtitle: 'LETUSAN VEI-7 TERDAHSYAT',
          detail: 'ABU MENYELIMUTI ATMOSFER BUMI',
          accent: '#ea580c',
          at: 1.45,
        },
        { type: 'bush', x: -3.55, z: 0.72, height: 0.72, color: '#4a6b48', at: 1.10 },
        { type: 'bush', x: 3.55, z: 0.72, height: 0.72, color: '#4a6b48', at: 1.20 },
      ],
    },

    // BAB 3 (19.60 - 30.52s): Eropa & Amerika 1816 — Tahun Tanpa Musim Panas + Badai Dingin!
    {
      id: 'bab3_eropa_1816',
      start: 19.60,
      end: 30.518,
      mood: 'rain',
      weather: 'rain',
      chapter: 'EROPA & AMERIKA 1816 · TAHUN TANPA MUSIM PANAS',
      chapterColor: '#0284c7',
      cutouts: [
        { type: 'hills', x: 0.0, z: -2.25, height: 1.90, color: '#273847', color2: '#1a2733', at: 0.25 },
        { type: 'citySkyline', x: 0.0, z: -1.45, height: 2.40, color: '#334155', color2: '#1e293b', windowLit: true, at: 0.48 },
        { type: 'lantern', x: -1.75, z: -0.45, y: 1.05, height: 0.86, lightIntensity: 2.3, at: 0.72 },
        { type: 'lantern', x: 1.75, z: -0.45, y: 1.05, height: 0.86, lightIntensity: 2.3, at: 0.82 },
        { type: 'pineTree', x: -3.35, z: -0.35, height: 2.30, leafColor: '#365568', leafHi: '#7da5ba', at: 0.88 },
        { type: 'pineTree', x: 3.35, z: -0.35, height: 2.30, leafColor: '#365568', leafHi: '#7da5ba', at: 0.98 },
        { type: 'villageHouse', x: -2.10, z: 0.48, height: 1.50, wallColor: '#cbd5e1', roofColor: '#475569', windowLit: true, at: 1.15 },
        { type: 'pineTree', x: 2.25, z: 0.55, height: 1.65, leafColor: '#456a7e', leafHi: '#94bccf', at: 1.25 },
        {
          type: 'infoCard',
          x: 0.0,
          y: 1.72,
          z: 0.35,
          height: 1.48,
          title: '1816',
          subtitle: 'TAHUN TANPA MUSIM PANAS',
          detail: 'SALJU TURUN DI BULAN JUNI',
          accent: '#0284c7',
          at: 3.95, // t=23.55s tepat saat "Tahun Tanpa Musim Panas"
        },
      ],
    },
  ],
};
