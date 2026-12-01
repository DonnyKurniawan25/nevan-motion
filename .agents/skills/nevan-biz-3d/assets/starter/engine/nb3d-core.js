// Nevan Biz 3D — Core Math, Easing, Timeline & SFX Cue Collector
(function (global) {
  'use strict';

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function easeOutBack(t) {
    t = clamp(t, 0, 1);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function springPop(t) {
    t = clamp(t, 0, 1);
    if (t === 0 || t === 1) return t;
    return 1 + Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * (2 * Math.PI / 3));
  }

  function findScene(scenes, t) {
    for (let i = 0; i < scenes.length; i++) {
      if (t < scenes[i].end || i === scenes.length - 1) return { scene: scenes[i], index: i };
    }
    return { scene: scenes[0] || null, index: 0 };
  }

  function collectSfxCues(episode) {
    const cues = [];
    const scenes = episode.scenes || [];
    scenes.forEach((sc, idx) => {
      if (idx > 0) cues.push({ t: Math.max(0, sc.start - 0.04), type: 'whoosh', vol: 0.30 });
      if (sc.ledgerCard && Array.isArray(sc.ledgerCard.rows)) {
        sc.ledgerCard.rows.forEach((r, ri) => {
          const rt = sc.start + (r.at != null ? r.at : ri * 0.45);
          cues.push({ t: rt, type: r.isTotal ? 'chime' : 'pop', vol: r.isTotal ? 0.48 : 0.28 });
        });
      }
      if (sc.phoneMockup) {
        cues.push({ t: sc.start + (sc.phoneMockup.at || 0.15), type: 'notif', vol: 0.42 });
      }
      if (sc.mathMode === 'revenueSlice' && Array.isArray(sc.slices)) {
        sc.slices.forEach((sl, si) => {
          cues.push({ t: sc.start + (sl.at != null ? sl.at : 0.6 + si * 0.9), type: 'slice', vol: 0.45 });
        });
      }
      if (sc.mathMode === 'balanceScale') {
        cues.push({ t: sc.start + (sc.balanceAt != null ? sc.balanceAt : 1.4), type: 'chime', vol: 0.52 });
      }
      if (sc.celebrate) {
        cues.push({ t: sc.start + 0.2, type: 'chime', vol: 0.55 });
      }
      if (Array.isArray(sc.sfx)) {
        sc.sfx.forEach((s) => {
          const st = s.absAt != null ? s.absAt : (sc.start + (s.at || 0));
          cues.push({ t: st, type: s.type || 'pop', vol: s.vol != null ? s.vol : 0.40 });
        });
      }
    });
    cues.sort((a, b) => a.t - b.t);
    return cues;
  }

  global.BizCore = {
    clamp,
    lerp,
    smoothstep,
    easeOutCubic,
    easeInOutCubic,
    easeOutBack,
    springPop,
    findScene,
    collectSfxCues,
  };
})(window);
