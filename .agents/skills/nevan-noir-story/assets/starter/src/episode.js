/* ============================================================================
   TEMPLATE EPISODE — Nevan Noir Story 2.5D v1.0
   Setiap adegan bisa pakai ilustrasi prosedural (`scene: 'bambooCorridor'`)
   ATAU ilustrasi AI kustom (`image: 'assets/adegan1.png'`).
   ============================================================================ */
'use strict';

window.EPISODE_DATA = {
  duration: 12.0,
  highlightWords: ['nusantara', 'gelap', 'misterius'],
  scenes: [
    {
      id: 'adegan1',
      start: 0.0,
      end: 6.0,
      scene: 'bedroomMoonlight',
      beats: [
        { at: 0.0, eyebrow: 'MITOS NUSANTARA', title: 'UANG HILANG', sub: 'tak ada yang masuk' },
      ],
    },
    {
      id: 'adegan2',
      start: 6.0,
      end: 12.0,
      scene: 'bambooCorridor',
      transition: 'mistWipe',
      character: 'spiritChild',
      beats: [
        { at: 0.0, eyebrow: 'SOSOK MISTERIUS', title: 'BAYANGAN MALAM', sub: 'mengintai dalam gelap' },
      ],
    },
  ],
};
