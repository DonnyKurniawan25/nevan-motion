// Nevan Pixel Story — Core Math, Timeline, Multi-Frame & Beat Evaluator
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
    return 1 + Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3));
  }
  function seededRandom(seed) {
    let s = (seed >>> 0) || 1337;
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
    if (!scenes.length) return { current: null, prev: null, transP: 1, transType: 'cut', index: 0 };
    const idx = findSceneIndex(scenes, t);
    const cur = scenes[idx];
    const prev = idx > 0 ? scenes[idx - 1] : null;
    const transType = cur.transition || 'cut';
    const transDur = cur.transitionDur != null ? cur.transitionDur : (transType === 'cut' ? 0 : 0.28);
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

  // Evaluate multi-frame sequence inside a scene (supports expression/pose swaps!)
  function evaluateActiveFrame(scene, t) {
    const frames = scene && scene.frames;
    if (!Array.isArray(frames) || !frames.length) {
      return {
        image: scene ? scene.image || null : null,
        expression: scene ? scene.expression || 'calm' : 'calm',
        prevImage: null,
        blend: 1,
        frameIndex: 0,
      };
    }
    const localT = Math.max(0, t - (scene.start || 0));
    let activeIdx = 0;
    for (let i = 0; i < frames.length; i++) {
      const trigger = frames[i].at != null ? frames[i].at : (frames[i].absAt != null ? frames[i].absAt - (scene.start || 0) : 0);
      if (localT >= trigger) activeIdx = i;
    }
    const cur = frames[activeIdx];
    const prev = activeIdx > 0 ? frames[activeIdx - 1] : null;
    const fade = cur.fade != null ? cur.fade : 0.0; // crisp pixel cut by default
    const curTrigger = cur.at != null ? cur.at : (cur.absAt != null ? cur.absAt - (scene.start || 0) : 0);
    const blend = (prev && fade > 0.001) ? clamp((localT - curTrigger) / fade, 0, 1) : 1;
    return {
      image: cur.image || scene.image || null,
      expression: cur.expression || scene.expression || 'calm',
      prevImage: blend < 1 && prev ? prev.image : null,
      blend,
      frameIndex: activeIdx,
      frameMeta: cur,
    };
  }

  // Evaluate dynamic top-left retro pixel HUD header (supports beats[] + animated counters + typing dots)
  function evaluateActiveBeat(scene, t) {
    if (!scene) return { eyebrow: '', headline: '', sub: '', typingDots: false, age: 1 };
    const base = {
      eyebrow: scene.eyebrow || '',
      headline: scene.headline || '',
      sub: scene.sub || '',
      typingDots: !!scene.typingDots,
      counter: scene.counter || null,
      at: scene.start || 0,
    };
    let active = base;
    if (Array.isArray(scene.beats) && scene.beats.length) {
      for (let i = 0; i < scene.beats.length; i++) {
        const b = scene.beats[i];
        const absAt = b.absAt != null ? b.absAt : ((scene.start || 0) + (b.at || 0));
        if (t >= absAt) {
          active = {
            eyebrow: b.eyebrow != null ? b.eyebrow : active.eyebrow,
            headline: b.headline != null ? b.headline : active.headline,
            sub: b.sub != null ? b.sub : active.sub,
            typingDots: b.typingDots != null ? b.typingDots : false,
            counter: b.counter != null ? b.counter : null,
            at: absAt,
          };
        }
      }
    }
    // Live animated numeric counter (e.g. 22% -> 50%)
    let renderedHeadline = active.headline;
    if (active.counter) {
      const c = active.counter;
      const cStart = c.absStart != null ? c.absStart : ((scene.start || 0) + (c.startAt || 0));
      const cEnd = c.absEnd != null ? c.absEnd : ((scene.start || 0) + (c.endAt || 1.2));
      const p = easeOutCubic(clamp((t - cStart) / (cEnd - cStart || 0.001), 0, 1));
      const val = Math.round(lerp(c.from || 0, c.to || 100, p));
      renderedHeadline = `${c.prefix || ''}${val}${c.suffix || ''}`;
    }
    return {
      eyebrow: active.eyebrow,
      headline: renderedHeadline,
      sub: active.sub,
      typingDots: !!active.typingDots,
      age: Math.max(0, t - active.at),
    };
  }

  // Collect all timed SFX cues for synth_audio.py
  function collectSfxCues(episode) {
    const cues = [];
    const scenes = episode.scenes || [];
    scenes.forEach((sc, idx) => {
      if (idx > 0 && sc.transition && sc.transition !== 'cut') {
        cues.push({ t: Math.max(0, sc.start - 0.04), type: 'whoosh', vol: 0.28 });
      }
      if (sc.notification) {
        const nt = sc.start + (sc.notification.at != null ? sc.notification.at : 0.18);
        cues.push({ t: nt, type: sc.notification.sfx || 'notif', vol: 0.55 });
      }
      if (sc.typingBubble) {
        const bt = sc.start + (sc.typingBubble.at != null ? sc.typingBubble.at : 0.25);
        cues.push({ t: bt, type: 'pop', vol: 0.35 });
      }
      if (sc.counter) {
        const ct = sc.start + (sc.counter.startAt || 0.1);
        cues.push({ t: ct, type: 'tick', vol: 0.30 });
      }
      if (sc.screenOffAt != null) {
        cues.push({ t: sc.start + sc.screenOffAt, type: 'poweroff', vol: 0.45 });
      }
      if (Array.isArray(sc.sfx)) {
        sc.sfx.forEach((s) => {
          const st = s.absAt != null ? s.absAt : (sc.start + (s.at || 0));
          cues.push({ t: st, type: s.type || 'pop', vol: s.vol != null ? s.vol : 0.4 });
        });
      }
    });
    cues.sort((a, b) => a.t - b.t);
    return cues;
  }

  global.PSCore = {
    clamp,
    lerp,
    smoothstep,
    easeOutCubic,
    easeInOutCubic,
    easeOutBack,
    springPop,
    seededRandom,
    findSceneIndex,
    evaluateSceneTransition,
    evaluateActiveFrame,
    evaluateActiveBeat,
    collectSfxCues,
  };
})(window);
