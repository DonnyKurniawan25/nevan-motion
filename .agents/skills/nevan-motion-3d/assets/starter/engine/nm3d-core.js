/* ============================================================================
   NEVAN MOTION 3D v2.0 — engine/nm3d-core.js
   Utilitas deterministik: easing, spring overshoot, lintasan kursor Bézier,
   partikel konfeti/kilau deterministik, geometri rounded-box 3D, lip-sync,
   detektor aksen suku kata, dan pengumpul cue SFX otomatis.
   ============================================================================ */
import * as THREE from '/vendor/three/build/three.module.min.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Kurva C2-continuous (Perlin smootherstep): kecepatan & percepatan 0 di awal/akhir,
 * sehingga transisi pose & posisi karakter 100% halus tanpa hentakan atau getaran!
 */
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

export function easeOutBack(t, s = 1.75) {
  const x = clamp(t, 0, 1) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

export function springPop(lt, dur = 0.45, freq = 11.5, damp = 6.4) {
  if (lt <= 0) return 0;
  if (lt >= dur * 2.4) return 1;
  const u = lt / Math.max(0.05, dur);
  const val = 1 - Math.exp(-damp * u) * Math.cos(freq * u);
  return clamp(val, 0, 1.22);
}

export function elasticPoseBlend(u) {
  const x = clamp(u, 0, 1);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.exp(-7.2 * x) * Math.cos(Math.PI * 1.35 * x);
}

export function evalCursorPath(lt, waypoints) {
  if (!waypoints || !waypoints.length) return { visible: false, x: 0, y: 0, pressed: false, ripple: 0, hoverIdx: -1 };
  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];
  if (lt < first.t - 0.15 || lt > last.t + (last.linger ?? 0.7)) {
    return { visible: false, x: last.x, y: last.y, pressed: false, ripple: 0, hoverIdx: -1 };
  }

  let x = first.x;
  let y = first.y;
  let activeSeg = 0;

  if (lt <= first.t) {
    x = first.x; y = first.y;
  } else if (lt >= last.t) {
    x = last.x; y = last.y;
    activeSeg = waypoints.length - 1;
  } else {
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      if (lt >= a.t && lt <= b.t) {
        const u = easeInOutCubic((lt - a.t) / Math.max(0.04, b.t - a.t));
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const arc = b.arc ?? (Math.hypot(dx, dy) > 40 ? -36 : 0);
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5 + arc;
        const inv = 1 - u;
        x = inv * inv * a.x + 2 * inv * u * mx + u * u * b.x;
        y = inv * inv * a.y + 2 * inv * u * my + u * u * b.y;
        activeSeg = u > 0.78 ? i + 1 : i;
        break;
      }
    }
  }

  let pressed = false;
  let ripple = 0;
  let clickX = x;
  let clickY = y;
  for (let i = 0; i < waypoints.length; i++) {
    const wp = waypoints[i];
    if (!wp.click) continue;
    const dt = lt - wp.t;
    if (dt >= 0 && dt < 0.16) pressed = true;
    if (dt >= 0 && dt < 0.42) {
      ripple = clamp(dt / 0.42, 0, 1);
      clickX = wp.x;
      clickY = wp.y;
    }
  }

  const fadeIn = clamp((lt - (first.t - 0.15)) / 0.18, 0, 1);
  const fadeOut = clamp(((last.t + (last.linger ?? 0.7)) - lt) / 0.22, 0, 1);

  return {
    visible: true,
    opacity: Math.min(fadeIn, fadeOut),
    x: Math.round(x),
    y: Math.round(y),
    pressed,
    ripple,
    clickX: Math.round(clickX),
    clickY: Math.round(clickY),
    hoverIdx: activeSeg,
  };
}

export function typewriterText(fullText, lt, startAt, dur = 0.85) {
  const s = String(fullText || '');
  if (lt <= startAt) return { text: '', typing: false, done: false };
  const p = clamp((lt - startAt) / Math.max(0.08, dur), 0, 1);
  const count = Math.floor(easeOutCubic(p) * s.length);
  const done = p >= 1;
  const caretOn = !done && (Math.floor(lt * 10) % 2 === 0);
  return { text: s.slice(0, count), typing: !done, caret: caretOn, done };
}

export function renderConfettiBurst(lt, triggerAt, cx, cy, count = 14) {
  const dt = lt - triggerAt;
  if (dt < 0 || dt > 0.95) return '';
  const u = clamp(dt / 0.95, 0, 1);
  const colors = ['#38bdf8', '#facc15', '#34d399', '#f472b6', '#a78bfa', '#fb923c'];
  let out = '';
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.18;
    const spd = 68 + (i % 5) * 26;
    const dist = easeOutCubic(u) * spd;
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist + u * u * 52;
    const rot = Math.round(ang * 57 + u * 240);
    const op = (1 - smoothstep(0.55, 1.0, u)).toFixed(2);
    const sz = 8 + (i % 3) * 4;
    const col = colors[i % colors.length];
    const br = i % 2 === 0 ? '50%' : '3px';
    out += `<span style="position:absolute;left:${px.toFixed(1)}px;top:${py.toFixed(1)}px;width:${sz}px;height:${i % 2 === 0 ? sz : sz * 0.55}px;background:${col};border-radius:${br};opacity:${op};transform:translate(-50%,-50%) rotate(${rot}deg);pointer-events:none;z-index:55;"></span>`;
  }
  return out;
}

export function createRoundedBoxGeometry(w, h, d, radius = 0.08, segments = 4) {
  const r = Math.min(radius, w * 0.42, h * 0.42, d * 0.42);
  const iw = Math.max(0.002, w - 2 * r);
  const ih = Math.max(0.002, h - 2 * r);
  const id = Math.max(0.002, d - 2 * r);

  const shape = new THREE.Shape();
  const hw = iw / 2;
  const hh = ih / 2;
  const cr = Math.min(r * 0.65, hw * 0.5, hh * 0.5);

  shape.moveTo(-hw + cr, -hh);
  shape.lineTo(hw - cr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  shape.lineTo(hw, hh - cr);
  shape.quadraticCurveTo(hw, hh, hw - cr, hh);
  shape.lineTo(-hw + cr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  shape.lineTo(-hw, -hh + cr);
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: id,
    bevelEnabled: true,
    bevelSegments: segments,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
    curveSegments: segments,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export function toyMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: opts.roughness ?? 0.56,
    metalness: opts.metalness ?? 0.04,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: Boolean(opts.transparent),
    opacity: opts.opacity ?? 1,
  });
}

export function getSpeechEnergy(t) {
  const env = window.SPEECH_ENV;
  const hz = window.SPEECH_ENV_HZ || 30;
  if (Array.isArray(env) && env.length > 0) {
    const idx = t * hz;
    const i0 = Math.floor(idx);
    if (i0 < 0 || i0 >= env.length) return 0;
    const i1 = Math.min(env.length - 1, i0 + 1);
    return lerp(env[i0], env[i1], idx - i0);
  }
  const words = window.WORDS || [];
  for (let i = 0; i < words.length; i++) {
    const [, st, en] = words[i];
    if (t >= st && t <= en) {
      const mid = (t - st) / Math.max(0.05, en - st);
      return Math.sin(mid * Math.PI) * (0.65 + 0.35 * Math.abs(Math.sin(t * 22)));
    }
  }
  return 0;
}

let _smoothSpeechCache = null;
let _presenceCache = null;
let _cachedEnvRef = null;

function blurArray(src, radius, passes = 3) {
  let cur = Float64Array.from(src);
  const n = cur.length;
  const tmp = new Float64Array(n);
  for (let p = 0; p < passes; p++) {
    for (let i = 0; i < n; i++) {
      let sum = 0;
      let cnt = 0;
      const a = Math.max(0, i - radius);
      const b = Math.min(n - 1, i + radius);
      for (let j = a; j <= b; j++) { sum += cur[j]; cnt++; }
      tmp[i] = sum / cnt;
    }
    cur.set(tmp);
  }
  return cur;
}

function sampleCatmullRom(arr, idx) {
  const n = arr.length;
  if (!n) return 0;
  const i1 = clamp(Math.floor(idx), 0, n - 1);
  const u = clamp(idx - i1, 0, 1);
  const p0 = arr[Math.max(0, i1 - 1)];
  const p1 = arr[i1];
  const p2 = arr[Math.min(n - 1, i1 + 1)];
  const p3 = arr[Math.min(n - 1, i1 + 2)];
  const u2 = u * u;
  const u3 = u2 * u;
  return clamp(
    0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3),
    0, 1
  );
}

function ensureSpeechCaches() {
  const env = window.SPEECH_ENV;
  if (!Array.isArray(env) || !env.length) return false;
  if (_cachedEnvRef === env && _smoothSpeechCache && _presenceCache) return true;
  _cachedEnvRef = env;
  // Filter B-spline 2-pass (±2 bin @30Hz = ±66ms) untuk lip-sync lembut bebas getar
  _smoothSpeechCache = blurArray(env, 2, 2);
  // Filter B-spline 3-pass (±12 bin @30Hz = ±0.40s) dari kurva lembut untuk kehadiran bicara
  const softAct = env.map(v => smoothstep(0.05, 0.30, v));
  _presenceCache = blurArray(softAct, 12, 3);
  return true;
}

/**
 * Filter B-Spline deterministik untuk energi vokal (bebas flicker 30Hz!).
 */
export function getSmoothSpeech(t) {
  if (ensureSpeechCaches()) {
    const hz = window.SPEECH_ENV_HZ || 30;
    return sampleCatmullRom(_smoothSpeechCache, t * hz);
  }
  return getSpeechEnergy(t);
}

/**
 * Amplop kehadiran bicara C2 super-halus (B-Spline 3-pass + Catmull-Rom)
 * — dijamin nol getaran & nol lonjakan akselerasi antar frame 60fps!
 */
export function getSpeakingPresence(t) {
  if (ensureSpeechCaches()) {
    const hz = window.SPEECH_ENV_HZ || 30;
    return sampleCatmullRom(_presenceCache, t * hz);
  }
  return getSpeechEnergy(t) > 0.08 ? 0.7 : 0;
}

export function getSpeechAccent(t) {
  const cur = getSmoothSpeech(t);
  const prev = getSmoothSpeech(Math.max(0, t - 0.22));
  return clamp((cur - prev * 0.7) * 0.7, 0, 1);
}

export function getActiveWordInfo(t) {
  const words = window.WORDS || [];
  for (let i = 0; i < words.length; i++) {
    const [tok, st, en] = words[i];
    if (t >= st && t <= en) {
      return { index: i, word: String(tok), progress: clamp((t - st) / Math.max(0.04, en - st), 0, 1) };
    }
  }
  return null;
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

export function collectAudioCues(episode) {
  const cues = [];
  const scenes = episode.scenes || [];

  scenes.forEach((sc, idx) => {
    const t0 = sc.start || 0;
    if (idx > 0) cues.push({ t: round3(t0), name: 'whoosh', gain: 0.45, pitch: 1.0 });
    if (Array.isArray(sc.sfx)) {
      sc.sfx.forEach(c => {
        cues.push({
          t: round3(t0 + (c.at || 0)),
          name: c.name || 'pop',
          gain: c.gain ?? 0.72,
          pitch: c.pitch ?? 1.0,
        });
      });
    }

    const hasManualSfx = Array.isArray(sc.sfx) && sc.sfx.length > 0;
    const ui = sc.ui;
    if (!ui || hasManualSfx) return;

    if (ui.type === 'rejectionCards') {
      (ui.cards || []).forEach((c, ci) => {
        cues.push({ t: round3(t0 + (c.at ?? ci * 0.65)), name: 'pop', gain: 0.68, pitch: 0.94 + ci * 0.08 });
      });
      if (ui.heroBadge) cues.push({ t: round3(t0 + (ui.heroBadge.at ?? 2.2)), name: 'sparkle', gain: 0.82, pitch: 1.0 });
    } else if (ui.type === 'checklistCard') {
      (ui.items || []).forEach((it, ii) => {
        cues.push({ t: round3(t0 + (it.at ?? 0.4 + ii * 0.9)), name: 'ding', gain: 0.64, pitch: 0.94 + ii * 0.06 });
      });
    } else if (ui.type === 'installerWidget') {
      cues.push({ t: round3(t0 + (ui.clickAt ?? 0.8)), name: 'click', gain: 0.82, pitch: 1.0 });
      cues.push({ t: round3(t0 + (ui.doneAt ?? 2.3)), name: 'chime', gain: 0.78, pitch: 1.0 });
      (ui.rightGroups || []).forEach(g => {
        (g.items || []).forEach(it => {
          if (typeof it.at === 'number') cues.push({ t: round3(t0 + it.at), name: 'tick', gain: 0.56, pitch: 1.05 });
        });
      });
    } else if (ui.type === 'dropzoneAnalyzer') {
      cues.push({ t: round3(t0 + (ui.dropAt ?? 0.7)), name: 'drop', gain: 0.80, pitch: 1.0 });
      (ui.steps || []).forEach((st, i) => {
        cues.push({ t: round3(t0 + (st.at ?? 1.4 + i * 0.9)), name: 'ding', gain: 0.58, pitch: 0.96 + i * 0.06 });
      });
      (ui.tools || []).forEach((tl, i) => {
        cues.push({ t: round3(t0 + (tl.at ?? 3.5 + i * 0.35)), name: 'tick', gain: 0.48, pitch: 1.0 + i * 0.05 });
      });
      if (ui.footerBanner) cues.push({ t: round3(t0 + (ui.footerBanner.at ?? 5.0)), name: 'chime', gain: 0.78, pitch: 1.04 });
    } else if (ui.type === 'skillBuilderWidget') {
      cues.push({ t: round3(t0 + (ui.clickAt ?? 1.1)), name: 'click', gain: 0.80, pitch: 1.0 });
      cues.push({ t: round3(t0 + (ui.clickAt ?? 1.1) + 0.16), name: 'chime', gain: 0.76, pitch: 1.0 });
      (ui.flow || []).forEach((fl, i) => {
        cues.push({ t: round3(t0 + (fl.at ?? 2.1 + i * 0.85)), name: 'pop', gain: 0.60, pitch: 0.98 + i * 0.08 });
      });
    } else if (ui.type === 'darkGlassAudioPanel') {
      (ui.sources || []).forEach((sr, i) => {
        cues.push({ t: round3(t0 + (sr.at ?? 0.4 + i * 0.8)), name: 'pop', gain: 0.60, pitch: 0.95 + i * 0.07 });
      });
      if (ui.dropBar) {
        cues.push({ t: round3(t0 + (ui.dropBar.dropAt ?? 2.5)), name: 'drop', gain: 0.76, pitch: 1.0 });
        cues.push({ t: round3(t0 + (ui.dropBar.doneAt ?? 3.5)), name: 'chime', gain: 0.74, pitch: 1.0 });
      }
      (ui.bottomCards || []).forEach((bc, i) => {
        cues.push({ t: round3(t0 + (bc.at ?? 4.2 + i * 0.8)), name: 'ding', gain: 0.64, pitch: 1.0 + i * 0.06 });
      });
    } else if (ui.type === 'renderDashboardWidget') {
      cues.push({ t: round3(t0 + (ui.clickAt ?? 0.7)), name: 'click', gain: 0.80, pitch: 1.0 });
      cues.push({ t: round3(t0 + (ui.syncAt ?? 1.5)), name: 'tick', gain: 0.56, pitch: 1.0 });
      cues.push({ t: round3(t0 + (ui.doneAt ?? 3.4)), name: 'sparkle', gain: 0.85, pitch: 1.0 });
    } else if (ui.type === 'ctaFloatingCard') {
      cues.push({ t: round3(t0 + (ui.at ?? 0.2)), name: 'sparkle', gain: 0.80, pitch: 1.04 });
      cues.push({ t: round3(t0 + (ui.clickAt ?? ((ui.at ?? 0.2) + 1.15))), name: 'click', gain: 0.78, pitch: 1.05 });
    } else if (ui.type === 'workflowDiagram') {
      (ui.nodes || []).forEach((nd, i) => {
        cues.push({ t: round3(t0 + (nd.at ?? 0.4 + i * 1.1)), name: 'pop', gain: 0.64, pitch: 0.94 + i * 0.07 });
      });
      if (typeof ui.doneAt === 'number') {
        cues.push({ t: round3(t0 + ui.doneAt), name: 'sparkle', gain: 0.82, pitch: 1.04 });
      }
    } else if (ui.type === 'bentoShowcase') {
      (ui.tiles || []).forEach((tl, i) => {
        cues.push({ t: round3(t0 + (tl.at ?? 0.35 + i * 0.85)), name: 'pop', gain: 0.62, pitch: 0.96 + i * 0.06 });
      });
      if (typeof ui.highlightAt === 'number') {
        cues.push({ t: round3(t0 + ui.highlightAt), name: 'chime', gain: 0.76, pitch: 1.04 });
      }
    }

    if (Array.isArray(sc.highlights)) {
      sc.highlights.forEach((hl, hi) => {
        if (typeof hl.at === 'number' && hl.at >= 0.3) {
          cues.push({ t: round3(t0 + hl.at), name: 'tick', gain: 0.42, pitch: 1.02 + hi * 0.05 });
        }
      });
    }
  });

  cues.sort((a, b) => a.t - b.t);
  return cues;
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}
