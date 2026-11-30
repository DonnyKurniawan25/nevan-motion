/* Konfigurasi Episode — Nevan Motion 3D v3.2 (Dual Mode: 'character' | 'motion-only') */
'use strict';

window.EPISODE_CONFIG = {
  title: 'Video Motion Graphic 3D AI',
  mode: 'character', // 'character' (Karakter 3D Chibi + UI) | 'motion-only' (Pure Motion Graphic 3D Interaktif)
  format: '9x16',
  fps: 60,
  brand: {
    handle: '@nevanmotion',
    avatarBg: '#2563eb',
    avatarText: 'N',
    logoText: 'N',
    logoBg: '#0f172a',
    logoAccent: '#38bdf8',
  },
  character: {
    skinColor: '#f6d4ba',
    hairColor: '#332724',
    hairHighlight: '#644e44',
    hoodieColor: '#3b5d85',
    hoodieLight: '#4e77a8',
    pantsColor: '#293345',
    shoeColor: '#67d1d8',
    beard: false,
    mustache: false,
    glasses: false,
  },
  caption: {
    enabled: true,
    maxWordsPerGroup: 3,
    highlightColor: '#fde047',
  },
  audio: {
    bgmMood: 'upbeat',
    bgmVolume: 0.20,
  },
};
