// Nevan Ink Scroll — Core Math, Timeline, Dynamic Brush Beats & SFX Cue Collector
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
  function springPop(t) {
    t = clamp(t, 0, 1);
    if (t === 0 || t === 1) return t;
    return 1 + Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3));
  }
  function seededRandom(seed) {
    let s = (seed >>> 0) || 9187;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function findSceneIndex(scenes, t) {
    for (let i = 0; i < scenes.length; i++) {
      if (t < scenes[i].end || i === scenes.length - 1) return i;
    }
    return 0;
  }

  function evaluateSceneTransition(episode, t) {
    const scenes = episode.scenes || [];
    if (!scenes.length) return { current: null, prev: null, transP: 1, transType: 'inkBleed', index: 0 };
    const idx = findSceneIndex(scenes, t);
    const cur = scenes[idx];
    const prev = idx > 0 ? scenes[idx - 1] : null;
    const transType = cur.transition || 'inkBleed';
    const transDur = cur.transitionDur != null ? cur.transitionDur : (transType === 'cut' ? 0 : 0.65);
    if (!prev || transDur <= 0.001 || transType === 'cut') {
      return { current: cur, prev: null, transP: 1, transType: 'cut', index: idx };
    }
    const elapsed = t - cur.start;
    if (elapsed >= transDur) {
      return { current: cur, prev: null, transP: 1, transType, index: idx };
    }
    return {
      current: cur,
      prev,
      transP: clamp(elapsed / transDur, 0, 1),
      transType,
      index: idx,
    };
  }

  // Evaluate top-left dry-brush chapter header (tag + title + sub), supports mid-scene beats[]
  function evaluateActiveBeat(scene, t) {
    if (!scene) return { tag: '', title: '', sub: '', age: 1, seed: 11 };
    let active = {
      tag: scene.tag || '',
      title: scene.title || '',
      sub: scene.sub || '',
      at: scene.start || 0,
      seed: scene.seed || 11,
    };
    if (Array.isArray(scene.beats) && scene.beats.length) {
      for (let i = 0; i < scene.beats.length; i++) {
        const b = scene.beats[i];
        const absAt = b.absAt != null ? b.absAt : ((scene.start || 0) + (b.at || 0));
        if (t >= absAt) {
          active = {
            tag: b.tag != null ? b.tag : active.tag,
            title: b.title != null ? b.title : active.title,
            sub: b.sub != null ? b.sub : active.sub,
            at: absAt,
            seed: (scene.seed || 11) + (i + 1) * 37,
          };
        }
      }
    }
    return {
      tag: active.tag,
      title: active.title,
      sub: active.sub,
      age: Math.max(0, t - active.at),
      seed: active.seed,
    };
  }

  // Collect timed SFX cues for synth_audio.py
  function collectSfxCues(episode) {
    const cues = [];
    const scenes = episode.scenes || [];
    scenes.forEach((sc, idx) => {
      if (idx === 0) {
        cues.push({ t: 0.08, type: 'brush', vol: 0.42 });
      } else {
        const tr = sc.transition || 'inkBleed';
        const sfxType = tr === 'brushSweep' ? 'brush' : (tr === 'inkBleed' ? 'inkdrop' : 'wind');
        cues.push({ t: Math.max(0, sc.start - 0.06), type: sfxType, vol: 0.45 });
      }
      if (Array.isArray(sc.beats)) {
        sc.beats.forEach((b) => {
          const bt = b.absAt != null ? b.absAt : (sc.start + (b.at || 0));
          cues.push({ t: bt, type: 'brush', vol: 0.34 });
        });
      }
      if (Array.isArray(sc.sfx)) {
        sc.sfx.forEach((s) => {
          const st = s.absAt != null ? s.absAt : (sc.start + (s.at || 0));
          cues.push({ t: st, type: s.type || 'gong', vol: s.vol != null ? s.vol : 0.48 });
        });
      }
    });
    cues.sort((a, b) => a.t - b.t);
    return cues;
  }

  global.ISCore = {
    clamp,
    lerp,
    smoothstep,
    easeOutCubic,
    easeInOutCubic,
    springPop,
    seededRandom,
    findSceneIndex,
    evaluateSceneTransition,
    evaluateActiveBeat,
    collectSfxCues,
  };
})(window);
