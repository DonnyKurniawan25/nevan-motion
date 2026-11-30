/* ============================================================================
   NEVAN NOIR STORY 2.5D v1.0 — engine/ns-core.js
   Utilitas deterministik: easing C2, springPop, Mulberry32 PRNG, evaluator
   adegan + micro-beats header kiri-atas, dan pengumpul cue SFX misteri/horor.
   ============================================================================ */
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

export function smootherstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

export function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function springPop(dt, dur = 0.28, freq = 12.5, damp = 7.2) {
  if (dt <= 0) return 0;
  if (dt >= dur * 2.4) return 1;
  const u = dt / Math.max(0.05, dur);
  return clamp(1 - Math.exp(-damp * u) * Math.cos(freq * u), 0, 1.18);
}

export function mulberry32(seed = 1908) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function findActiveScene(scenes, t) {
  if (!scenes || !scenes.length) return null;
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    if (t >= s.start && (t < s.end || i === scenes.length - 1)) {
      return { scene: s, index: i, localT: Math.max(0, t - s.start) };
    }
  }
  const last = scenes[scenes.length - 1];
  return { scene: last, index: scenes.length - 1, localT: Math.max(0, t - last.start) };
}

/**
 * Evaluasi transisi atmosfer antar adegan (crossfade, mistWipe, lampFlicker, darkZoom).
 */
export function evaluateSceneTransition(scenes, t) {
  const cur = findActiveScene(scenes, t);
  const res = {
    curIdx: cur ? cur.index : 0,
    prevIdx: -1,
    blend: 1, // 0 -> 1 saat masuk adegan baru
    type: 'crossfade',
    localT: cur ? cur.localT : 0,
    scene: cur ? cur.scene : null,
  };
  if (!cur || cur.index === 0) return res;

  const dur = Number(cur.scene.transDur ?? 0.65);
  if (cur.localT < dur) {
    res.prevIdx = cur.index - 1;
    res.blend = smootherstep(cur.localT / Math.max(0.1, dur));
    res.type = cur.scene.transition || 'crossfade';
  }
  return res;
}

/**
 * Evaluasi header 3-baris kiri atas yang bisa berganti dinamis di tengah adegan (`beats[]`).
 */
export function evaluateActiveBeat(scene, localT) {
  if (!scene) return null;
  const beats = Array.isArray(scene.beats) && scene.beats.length
    ? scene.beats
    : (scene.title ? [{ at: 0, eyebrow: scene.eyebrow || '', title: scene.title, sub: scene.sub || '' }] : []);
  if (!beats.length) return null;

  let active = beats[0];
  for (let i = 0; i < beats.length; i++) {
    if (localT >= (beats[i].at ?? 0)) active = beats[i];
  }
  const dt = Math.max(0, localT - (active.at ?? 0));
  return {
    eyebrow: active.eyebrow ?? scene.eyebrow ?? '',
    title: active.title ?? scene.title ?? '',
    sub: active.sub ?? scene.sub ?? '',
    dt,
    key: `${scene.id || ''}|${active.eyebrow || ''}|${active.title || ''}|${active.sub || ''}`,
  };
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

/**
 * Pengumpul otomatis cue SFX misteri/folklore:
 * boom, whisper, chime, creak, heartbeat, flicker, riser.
 */
export function collectAudioCues(episode) {
  const cues = [];
  const scenes = episode.scenes || [];

  scenes.forEach((sc, idx) => {
    const t0 = Number(sc.start || 0);
    if (idx === 0) {
      cues.push({ t: 0.05, name: 'boom', gain: 0.65, pitch: 0.92 });
    } else {
      const tr = sc.transition || 'crossfade';
      cues.push({ t: round3(t0), name: tr === 'lampFlicker' ? 'flicker' : 'whisper', gain: 0.62, pitch: 0.96 + (idx % 3) * 0.05 });
      if (sc.character || sc.scene === 'dimTableDeal' || sc.scene === 'banyanShrine') {
        cues.push({ t: round3(t0 + 0.12), name: 'boom', gain: 0.58, pitch: 0.88 + (idx % 2) * 0.08 });
      }
    }

    if (Array.isArray(sc.sfx)) {
      sc.sfx.forEach((c) => {
        cues.push({
          t: round3(t0 + (c.at || 0)),
          name: c.name || 'chime',
          gain: c.gain ?? 0.65,
          pitch: c.pitch ?? 1.0,
        });
      });
    } else if (Array.isArray(sc.beats) && sc.beats.length > 1) {
      sc.beats.slice(1).forEach((b, bi) => {
        cues.push({
          t: round3(t0 + Number(b.at || 0)),
          name: bi % 2 === 0 ? 'chime' : 'heartbeat',
          gain: 0.42,
          pitch: 0.94 + bi * 0.05,
        });
      });
    }
  });

  cues.sort((a, b) => a.t - b.t);
  return cues;
}
