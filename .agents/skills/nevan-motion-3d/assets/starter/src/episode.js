/* Koreografi Adegan Episode — Nevan Motion 3D v2.0 */
'use strict';

window.EPISODE_DATA = {
  duration: 10.0,
  scenes: [
    {
      id: 'hook',
      start: 0.0,
      end: 5.0,
      env: 'studioDesk',
      stepPill: 'Gak pakai ini...',
      stepPillLight: true,
      char: {
        pose: 'typing',
        mood: 'neutral',
        keyframes: [
          { t: 1.8, pose: 'explain', mood: 'neutral', rotY: -0.10 },
          { t: 2.5, pose: 'pointUp', mood: 'happy', rotY: 0.08 },
        ],
      },
      ui: {
        type: 'rejectionCards',
        cards: [
          { label: 'Blender 3D', icon: 'cube', at: 0.2 },
          { label: 'After Effects', icon: 'ae', at: 0.9 },
          { label: 'Ngoding Manual', icon: 'code', at: 1.6 },
        ],
        heroBadge: {
          eyebrow: 'DIBUAT PAKAI',
          title: 'Nevan Motion 3D',
          icon: 'sparkle',
          at: 2.4,
        },
      },
    },
    {
      id: 'cta',
      start: 5.0,
      end: 10.0,
      env: 'skyCityCTA',
      stepPill: null,
      char: {
        pose: 'wave',
        mood: 'happy',
        x: -0.35,
      },
      ui: {
        type: 'ctaFloatingCard',
        question: 'Siap Bikin Video 3D Kamu?',
        ctaText: 'Mulai Sekarang!',
        previewTitle: 'NEVAN 3D',
        previewSub: 'Auto-Sync VO',
        at: 0.2,
      },
    },
  ],
};
