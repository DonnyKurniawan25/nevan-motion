// Timeline Adegan — Nevan Pixel Story v1.0
// Ganti preset offline dengan assets/scene*.jpg hasil image-generator untuk kualitas anime 16-bit pro!
window.EPISODE = {
  duration: 4.0,
  handle: '@nevanmotion',
  captionMaxWords: 1,
  scanlineOpacity: 0.04,
  highlightWords: ['p', 'nyiksa', 'london', 'stres', 'pasti', 'nggak', 'otak', 'jangan'],
  scenes: [
    {
      id: 'hook_chat',
      start: 0.0,
      end: 4.0,
      preset: 'bedroomPhone',
      expression: 'shocked',
      eyebrow: 'LAST SEEN: ONLINE',
      headline: '23:47',
      sub: '1 pesan baru',
      zoomFrom: 1.0,
      zoomTo: 1.22,
      phoneGlow: { x: 0.56, y: 0.42, r: 0.30, color: '130, 240, 255', alpha: 0.36 },
      sweatDrop: { x: 0.35, y: 0.45, at: 1.4, px: 9 },
      notification: { at: 0.25, sender: 'Dia', message: 'P', time: 'sekarang', sfx: 'notif' },
    },
  ],
};
