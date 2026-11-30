/* ============================================================================
   NEVAN POP-UP BOOK 3D v1.0 — engine/npb-core.js
   Utilitas deterministik: easing C2, pantulan pegas karton (cardstockSpring),
   smoothing energi suara VO, tekstur serat kertas prosedural, dan pengumpul
   cue SFX fisik (pageFlip, paperPop, paperFold, lanternOff, stamp, rain).
   ============================================================================ */
import * as THREE from '/vendor/three/build/three.module.min.js';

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

export function easeInCubic(t) {
  const u = clamp(t, 0, 1);
  return u * u * u;
}

export function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Kurva pegas karton (cardstock spring): potongan kertas berdiri tegak
 * dari sudut -90° (rebah rata) ke 0° dengan sedikit pantulan fisik kertas tebal!
 */
export function cardstockPop(dt, dur = 0.68, freq = 8.4, damp = 5.4) {
  if (dt <= 0) return 0;
  if (dt >= dur * 2.5) return 1;
  const u = dt / Math.max(0.08, dur);
  const val = 1 - Math.exp(-damp * u) * Math.cos(freq * u);
  return clamp(val, 0, 1.14);
}

/**
 * Kurva melipat rata kembali ke halaman buku sebelum halaman dibalik.
 */
export function cardstockFoldDown(dt, dur = 0.42) {
  if (dt <= 0) return 1;
  if (dt >= dur) return 0;
  return 1 - easeInCubic(dt / Math.max(0.08, dur));
}

/**
 * Generator angka pseudo-acak deterministik (Mulberry32) untuk tekstur kertas, bintang, & hujan.
 */
export function mulberry32(seed = 1337) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Tambahkan serat kertas halus deterministik ke konteks 2D Canvas.
 */
export function applyPaperGrain(ctx, w, h, alpha = 0.06, seed = 42) {
  const rnd = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < Math.floor((w * h) / 420); i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.6 + rnd() * 1.4;
    ctx.fillStyle = rnd() > 0.5 ? `rgba(255,250,240,${alpha})` : `rgba(45,35,25,${alpha * 0.9})`;
    ctx.fillRect(x, y, r, r);
  }
  ctx.strokeStyle = `rgba(60,48,34,${alpha * 0.55})`;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 48; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const len = 8 + rnd() * 24;
    const ang = rnd() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();
}

export function makeCanvasTexture(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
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
      return Math.sin(mid * Math.PI) * 0.72;
    }
  }
  return 0;
}

export function findActivePage(pages, t) {
  if (!pages || !pages.length) return null;
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    if (t >= p.start && (t < p.end || i === pages.length - 1)) {
      return { page: p, index: i, localT: Math.max(0, t - p.start) };
    }
  }
  const last = pages[pages.length - 1];
  return { page: last, index: pages.length - 1, localT: Math.max(0, t - last.start) };
}

/**
 * Evaluasi state transisi balik halaman 3D di perbatasan antar halaman buku.
 * Durasi total balik halaman ~1.40s:
 *  - [boundary - 0.55 .. boundary - 0.15]: cutout halaman lama melipat rata (foldOut 0->1)
 *  - [boundary - 0.25 .. boundary + 0.65]: lembaran kertas 3D melengkung membalik 180° (flipP 0->1)
 *  - Di boundary + 0.20 (saat kertas tegak di tengah): swap halaman aktif lama -> baru!
 */
export function evaluatePageTurn(pages, t) {
  const out = {
    active: false,
    fromIdx: 0,
    toIdx: 0,
    displayIdx: 0,
    flipP: 0,       // 0 -> 1 saat lembar halaman 3D membalik dari kanan ke kiri
    foldOutP: 0,    // 0 -> 1 melipat rata cutout halaman lama
    camLift: 0,     // 0 -> 1 kamera sedikit naik saat halaman dibalik
    fromPage: null,
    toPage: null,
  };
  if (!pages || !pages.length) return out;

  const cur = findActivePage(pages, t);
  out.displayIdx = cur.index;
  out.fromIdx = cur.index;
  out.toIdx = cur.index;
  out.fromPage = cur.page;
  out.toPage = cur.page;

  for (let i = 1; i < pages.length; i++) {
    const boundary = pages[i].start;
    const preFoldStart = boundary - 0.52;
    const flipStart = boundary - 0.24;
    const flipEnd = boundary + 0.66;
    const swapT = boundary + 0.14;

    if (t >= preFoldStart && t <= flipEnd) {
      out.active = true;
      out.fromIdx = i - 1;
      out.toIdx = i;
      out.fromPage = pages[i - 1];
      out.toPage = pages[i];
      out.foldOutP = clamp((t - preFoldStart) / 0.36, 0, 1);
      out.flipP = clamp((t - flipStart) / (flipEnd - flipStart), 0, 1);
      out.displayIdx = t < swapT ? (i - 1) : i;
      out.camLift = Math.sin(clamp((t - preFoldStart) / (flipEnd - preFoldStart), 0, 1) * Math.PI);
      break;
    }
  }
  return out;
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

/**
 * Pengumpul otomatis cue SFX fisik buku pop-up:
 * pageFlip, paperFold, paperPop, stamp, lanternOff, thunder, whoosh.
 */
export function collectAudioCues(episode) {
  const cues = [];
  const pages = episode.pages || [];

  pages.forEach((pg, idx) => {
    const t0 = Number(pg.start || 0);
    if (idx > 0) {
      cues.push({ t: round3(Math.max(0, t0 - 0.46)), name: 'paperFold', gain: 0.55, pitch: 0.96 });
      cues.push({ t: round3(Math.max(0, t0 - 0.16)), name: 'pageFlip', gain: 0.86, pitch: 0.98 + (idx % 3) * 0.04 });
    }

    if (Array.isArray(pg.sfx)) {
      pg.sfx.forEach((c) => {
        cues.push({
          t: round3(t0 + (c.at || 0)),
          name: c.name || 'paperPop',
          gain: c.gain ?? 0.68,
          pitch: c.pitch ?? 1.0,
        });
      });
    }

    const hasManual = Array.isArray(pg.sfx) && pg.sfx.length > 0;
    if (!hasManual) {
      // Kumpulkan cue pop-up kertas untuk elemen yang muncul bergantian (dibatasi agar tidak terlalu ramai)
      const popTimes = [];
      (pg.cutouts || []).forEach((co) => {
        const at = Number(co.at ?? 0.35);
        if (at >= 0.25 && popTimes.every((pt) => Math.abs(pt - at) > 0.42)) {
          popTimes.push(at);
          const isCard = co.type === 'decreeCard' || co.type === 'infoCard';
          cues.push({
            t: round3(t0 + at),
            name: isCard ? 'stamp' : 'paperPop',
            gain: isCard ? 0.72 : 0.48,
            pitch: 0.92 + (popTimes.length % 5) * 0.05,
          });
        }
      });

      // Cue dramatis saat lampu/lentera padam
      if (pg.lightsOutAt != null) {
        cues.push({ t: round3(t0 + Number(pg.lightsOutAt)), name: 'lanternOff', gain: 0.84, pitch: 1.0 });
      }
      if (pg.weather === 'rain' || pg.weather === 'storm') {
        cues.push({ t: round3(t0 + 0.5), name: 'thunder', gain: 0.48, pitch: 0.95 });
      }
    }
  });

  cues.sort((a, b) => a.t - b.t);
  return cues;
}
