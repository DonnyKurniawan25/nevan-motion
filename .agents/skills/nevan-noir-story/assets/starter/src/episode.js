/* ============================================================================
   DEMO ORISINAL — Nevan Noir Story 2.5D v1.0 (100% Offline Procedural Comic Art)
   Topik: Misteri Mercusuar Karang Hitam (1884)
   4 Adegan Komik Tinta Gelap Cel-Shaded + 2.5D Ken Burns, Kabut Laut,
   Kedipan Lentera, Kunang-kunang, Siluet Penjaga & Micro-Beats Dinamis!
   ============================================================================ */
'use strict';

window.EPISODE_DATA = {
  duration: 25.694,
  highlightWords: ['berkabut', 'mercusuar', 'badai', 'lentera', 'sendiri', 'penjaga', 'siluet', 'kapal', 'kabut', 'menghilang', 'lonceng'],
  scenes: [
    {
      id: 'tebing_mercusuar',
      start: 0.0,
      end: 8.10,
      scene: 'blackReefLighthouse',
      zoomFrom: 1.02,
      zoomTo: 1.13,
      fog: 0.85,
      lights: [{ x: 0.63, y: 0.315, r: 0.32 }],
      beats: [
        { at: 0.0, eyebrow: 'ARSIP MARITIM · 1884', title: 'KARANG HITAM', sub: 'mercusuar tua di ujung tanjung' },
        { at: 3.1, eyebrow: 'SEJAK 1884', title: 'MENARA TUA', sub: 'berdiri di tebing berkabut' },
      ],
    },
    {
      id: 'ruang_lentera',
      start: 8.10,
      end: 16.00,
      scene: 'lanternTowerRoom',
      transition: 'lampFlicker',
      zoomFrom: 1.02,
      zoomTo: 1.14,
      fog: 0.72,
      lights: [{ x: 0.50, y: 0.42, r: 0.36 }, { x: 0.82, y: 0.71, r: 0.20 }],
      beats: [
        { at: 0.0, eyebrow: 'SAAT BADAI MALAM', title: 'LENTERA MENYALA', sub: 'berputar sendiri di puncak menara' },
        { at: 4.5, eyebrow: 'KEJADIAN GANJIL', title: 'TANPA PENJAGA', sub: 'ruang menara telah lama kosong' },
      ],
    },
    {
      id: 'kapal_kabut',
      start: 16.00,
      end: 21.15,
      scene: 'ghostSchooner',
      transition: 'mistWipe',
      zoomFrom: 1.02,
      zoomTo: 1.14,
      fog: 1.05,
      lights: [{ x: 0.70, y: 0.61, r: 0.18 }],
      beats: [
        { at: 0.0, eyebrow: 'KESAKSIAN PELAUT', title: 'KAPAL KUNO', sub: 'melaju pelan menembus kabut' },
      ],
    },
    {
      id: 'lonceng_dermaga',
      start: 21.15,
      end: 25.694,
      scene: 'dockBellCompass',
      transition: 'darkZoom',
      zoomFrom: 1.02,
      zoomTo: 1.11,
      fog: 0.78,
      lights: [{ x: 0.78, y: 0.47, r: 0.26 }],
      beats: [
        { at: 0.0, eyebrow: 'MISTERI PESISIR', title: 'LONCENG DERMAGA', sub: 'lenyap saat dentang berbunyi' },
      ],
    },
  ],
};
