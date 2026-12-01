// Timeline Episode Demo Orisinal — Nevan Pixel Story v1.1 (100% Offline 16-Bit Pixel Art)
// Topik: Sains Otak — Kenapa Ide Terbaik Muncul Saat Mandi? (Shower Effect)
// Disinkronkan tepat ke timestamp VO (32.61 detik) dari src/words.js
window.EPISODE = {
  duration: 32.606,
  handle: '@nevanmotion',
  captionMaxWords: 1,
  scanlineOpacity: 0.035,
  highlightWords: [
    'laptop', 'buntu', 'mandi', 'brilian', 'sains', 'fokus',
    'bawaan', 'santai', 'memori', 'terhubung', 'mentok', 'rehat', 'bernafas',
  ],
  scenes: [
    // Adegan 1 (0.00 - 4.70s): Buntu Depan Laptop Jam 01:15 + Notif Tim Desain
    {
      id: 'stuck_laptop',
      start: 0.0,
      end: 4.70,
      preset: 'stuckLaptopDesk',
      frames: [
        { at: 0.0, expression: 'tired' },
        { at: 2.9, expression: 'stressed' },
      ],
      eyebrow: 'DEADLINE BESOK',
      headline: '01:15',
      sub: 'otak buntu total',
      zoomFrom: 1.0,
      zoomTo: 1.08,
      focusX: 0.50,
      focusY: 0.55,
      phoneGlow: { x: 0.50, y: 0.66, r: 0.28, color: '125, 235, 255', alpha: 0.34 },
      sweatDrop: { x: 0.36, y: 0.47, at: 1.80, px: 9 },
      stressLines: { x: 0.50, y: 0.39, rx: 0.16, ry: 0.06, at: 2.85 },
      stressShake: { at: 3.10, amp: 1.9 },
      notification: { at: 0.65, sender: 'Tim Desain', message: 'Ide baru dong!', time: 'sekarang', sfx: 'notif' },
    },

    // Adegan 2 (4.70 - 13.35s): Masuk Kamar Mandi -> Bohlam Ide Brilian Menyala!
    {
      id: 'shower_eureka',
      start: 4.70,
      end: 13.35,
      transition: 'cut',
      preset: 'cozyShowerIdea',
      frames: [
        { at: 0.0, expression: 'relaxed' },
        { at: 1.75, expression: 'eureka' }, // tepat di t=6.45s "ide brilian"!
      ],
      beats: [
        { at: 0.0, eyebrow: 'SHOWER EFFECT', headline: '07:10', sub: 'ide mendadak muncul!' },
        { at: 4.5, eyebrow: 'SAINS OTAK', headline: 'RILEKS', sub: 'berhenti fokus layar' },
      ],
      zoomFrom: 1.0,
      zoomTo: 1.09,
      focusX: 0.54,
      focusY: 0.50,
      lamps: [
        { x: 0.84, y: 0.28, r: 0.20, color: '254, 240, 138', alpha: 0.36, speed: 2.2 },
      ],
      sfx: [{ at: 1.75, type: 'pop', vol: 0.48 }],
    },

    // Adegan 3 (13.35 - 23.45s): Jaringan Mode Bawaan (DMN) Aktif 18% -> 100% + Sinapsis Otak!
    {
      id: 'brain_dmn',
      start: 13.35,
      end: 23.45,
      transition: 'cut',
      preset: 'pixelBrainDmn',
      beats: [
        {
          at: 0.0,
          eyebrow: 'DEFAULT MODE',
          headline: '18%',
          sub: 'jaringan otak aktif',
          counter: { from: 18, to: 100, suffix: '%', startAt: 0.45, endAt: 2.80 },
        },
        {
          at: 5.20,
          eyebrow: 'MEMORI ACAK',
          headline: 'DMN',
          sub: 'terhubung otomatis',
        },
      ],
      zoomFrom: 1.0,
      zoomTo: 1.07,
      focusX: 0.50,
      focusY: 0.50,
      lamps: [
        { x: 0.50, y: 0.49, r: 0.32, color: '56, 189, 248', alpha: 0.26, speed: 3.4 },
      ],
      pixelLoader: { x: 0.82, y: 0.34, r: 22, at: 0.40 },
    },

    // Adegan 4 (23.45 - 32.61s): Pagi Cerah Rehat Sebentar — Biarkan Otakmu Bernafas!
    {
      id: 'sunrise_rehat',
      start: 23.45,
      end: 32.606,
      transition: 'cut',
      preset: 'eurekaDesk',
      frames: [{ at: 0.0, expression: 'calm' }],
      eyebrow: 'SOLUSI CEPAT',
      typingDots: true,
      sub: 'biarkan otak bernafas',
      zoomFrom: 1.0,
      zoomTo: 1.06,
      focusX: 0.50,
      focusY: 0.54,
      lamps: [
        { x: 0.72, y: 0.36, r: 0.28, color: '253, 186, 116', alpha: 0.30, speed: 1.8 },
      ],
      notification: { at: 3.10, sender: 'Otakmu', message: 'Ide baru ketemu!', time: 'baru saja', sfx: 'notif' },
    },
  ],
};
