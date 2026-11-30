/* ============================================================================
   TEMPLATE EPISODE — Nevan Pop-Up Book 3D v1.0
   Susun array `pages[]` mengikuti timestamp VO asli di `src/words.js`!
   ============================================================================ */
'use strict';

window.EPISODE_DATA = {
  duration: 12.0,
  pages: [
    {
      id: 'bab1',
      start: 0.0,
      end: 6.0,
      mood: 'night',
      chapter: 'BAB 1 · MALAM PENENTUAN',
      lightsOutAt: 4.5,
      cutouts: [
        { type: 'fortress', x: 0, z: -1.65, height: 2.35, at: 0.15 },
        { type: 'lantern', x: -1.55, z: -0.95, y: 1.05, height: 0.95, at: 0.45 },
        { type: 'lantern', x: 1.55, z: -0.95, y: 1.05, height: 0.95, at: 0.55 },
        { type: 'soldier', x: -2.55, z: -0.25, height: 1.75, at: 0.80 },
        { type: 'soldier', x: 2.55, z: -0.25, height: 1.75, at: 0.95 },
        { type: 'heroFemale', x: 0.0, z: 0.45, height: 1.95, prop: 'blade', at: 1.20 },
      ],
    },
    {
      id: 'bab2',
      start: 6.0,
      end: 12.0,
      mood: 'day',
      chapter: 'BAB 2 · AWAL KISAH',
      cutouts: [
        { type: 'hills', x: 0.6, z: -2.2, height: 1.95, at: 0.35 },
        { type: 'rumahGadang', x: -1.35, z: -0.9, height: 2.25, at: 0.70 },
        { type: 'palmTree', x: -3.55, z: -0.2, height: 2.35, at: 0.95 },
        { type: 'decreeCard', x: 1.55, z: -0.5, y: 0.95, height: 1.65, title: 'BELASTING', subtitle: 'PAJAK KOLONIAL · 1908', detail: 'TANAH PUSAKA · RUMAH · KEPALA', at: 1.60 },
      ],
    },
  ],
};
