/* ============================================================================
   NEVAN MOTION 3D v3.0 — engine/nm3d-transitions.js
   6 Transisi Adegan Broadcast berbasis SVG Vector 100% Bebas Glitch Tile Chrome
   + Gerak Kamera 3D Tersinkronisasi:
     1. swishRight   — 3 pita kaca miring menyapu kiri → kanan + whip pan kamera
     2. swishLeft    — 3 pita kaca miring menyapu kanan → kiri + whip pan kamera
     3. zoomDive     — Kamera 3D menukik masuk + pendaran cahaya radial + cincin
     4. splitCurtain — Dua panel pintu diagonal menutup & membuka beraksen emas
     5. irisCircle   — Portal lingkaran modern bercincin emas membuka studio baru
     6. liftReveal   — Tirai kaca vertikal meluncur naik + crane kamera 3D
   ============================================================================ */
import { clamp, lerp, easeOutCubic, easeInOutCubic, smootherstep } from './nm3d-core.js';

const AUTO_CYCLE = ['swishRight', 'splitCurtain', 'zoomDive', 'swishLeft', 'irisCircle', 'liftReveal'];

export function evaluateTransition(scenes, t) {
  const result = {
    html: '',
    camOff: { x: 0, y: 0, z: 0, roll: 0 },
    outProgress: 0,
    inProgress: 1,
    activeType: null,
  };
  if (!Array.isArray(scenes) || scenes.length < 2) return result;

  const HALF_DUR = 0.34;

  for (let i = 1; i < scenes.length; i++) {
    const cutT = scenes[i].start;
    const dt = t - cutT;
    if (Math.abs(dt) <= HALF_DUR) {
      const type = scenes[i].transition || AUTO_CYCLE[(i - 1) % AUTO_CYCLE.length];
      const u = clamp((dt + HALF_DUR) / (2 * HALF_DUR), 0, 1);
      const peak = Math.sin(u * Math.PI);
      const peakSmooth = peak * peak;
      const isNight = scenes[i].env === 'nightCoding' || scenes[i].env === 'nightCity';
      const accent = isNight ? '#38bdf8' : '#2563eb';
      const darkBase = isNight ? '#0f172a' : '#1e293b';

      result.activeType = type;
      if (dt < 0) result.outProgress = smootherstep(1 - Math.abs(dt) / HALF_DUR);
      else result.inProgress = smootherstep(dt / HALF_DUR);

      if (type === 'swishRight' || type === 'swishLeft') {
        const dir = type === 'swishRight' ? 1 : -1;
        const preCurve = dt < 0 ? smootherstep(1 + dt / HALF_DUR) : 0;
        const postCurve = dt >= 0 ? (1 - smootherstep(dt / HALF_DUR)) : 0;
        result.camOff.x = dt < 0 ? dir * preCurve * 1.25 : -dir * postCurve * 1.05;
        result.camOff.roll = dt < 0 ? -dir * preCurve * 0.04 : dir * postCurve * 0.03;

        // 3 poligon pita kaca miring penuh 1080x1920 via SVG (nol bug kliping Chrome!)
        const p1 = easeInOutCubic(clamp(u / 0.80, 0, 1));
        const p2 = easeInOutCubic(clamp((u - 0.10) / 0.80, 0, 1));
        const p3 = easeInOutCubic(clamp((u - 0.20) / 0.80, 0, 1));
        const bandW = 1480;
        const skew = 260 * dir;
        const makeBand = (p, fill, op) => {
          const x = dir === 1
            ? lerp(-bandW - 320, 1400, p)
            : lerp(1400, -bandW - 320, p);
          const pts = `${x.toFixed(1)},0 ${(x + bandW).toFixed(1)},0 ${(x + bandW - skew).toFixed(1)},1920 ${(x - skew).toFixed(1)},1920`;
          return `<polygon points="${pts}" fill="${fill}" opacity="${op}"/>`;
        };

        result.html = `<svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="none" style="display:block">
          ${makeBand(p1, accent, '0.95')}
          ${makeBand(p2, darkBase, '0.98')}
          ${makeBand(p3, '#f8fafc', '0.92')}
        </svg>`;
      } else if (type === 'zoomDive') {
        if (dt < 0) {
          const p = smootherstep(1 + dt / HALF_DUR);
          result.camOff.z = -p * 2.2;
          result.camOff.y = -p * 0.22;
        } else {
          const p = 1 - smootherstep(dt / HALF_DUR);
          result.camOff.z = p * 1.9;
          result.camOff.y = p * 0.18;
        }
        const ringR = lerp(80, 1480, easeOutCubic(u));
        const flashOp = (peakSmooth * 0.88).toFixed(2);
        const ringOp = (peak * 0.85).toFixed(2);
        result.html = `<svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="none" style="display:block">
          <defs>
            <radialGradient id="nmZD" cx="50%" cy="48%" r="68%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="55%" stop-color="${accent}"/>
              <stop offset="100%" stop-color="${darkBase}"/>
            </radialGradient>
          </defs>
          <rect width="1080" height="1920" fill="url(#nmZD)" opacity="${flashOp}"/>
          <circle cx="540" cy="920" r="${ringR.toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="24" opacity="${ringOp}"/>
          <circle cx="540" cy="920" r="${(ringR * 0.72).toFixed(1)}" fill="none" stroke="#fde047" stroke-width="10" opacity="${ringOp}"/>
        </svg>`;
      } else if (type === 'splitCurtain') {
        const closeAmt = dt < 0 ? smootherstep(1 + dt / HALF_DUR) : (1 - smootherstep(dt / HALF_DUR));
        const gap = lerp(740, 0, closeAmt);
        result.camOff.z = -closeAmt * 0.65;
        const lx = 540 - gap;
        const rx = 540 + gap;
        result.html = `<svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="none" style="display:block">
          <polygon points="-200,0 ${(lx + 110).toFixed(1)},0 ${(lx - 110).toFixed(1)},1920 -200,1920" fill="${darkBase}"/>
          <line x1="${(lx + 110).toFixed(1)}" y1="0" x2="${(lx - 110).toFixed(1)}" y2="1920" stroke="${accent}" stroke-width="16"/>
          <polygon points="${(rx + 110).toFixed(1)},0 1280,0 1280,1920 ${(rx - 110).toFixed(1)},1920" fill="#172554"/>
          <line x1="${(rx + 110).toFixed(1)}" y1="0" x2="${(rx - 110).toFixed(1)}" y2="1920" stroke="#facc15" stroke-width="14"/>
        </svg>`;
      } else if (type === 'irisCircle') {
        const closeAmt = dt < 0 ? smootherstep(1 + dt / HALF_DUR) : (1 - smootherstep(dt / HALF_DUR));
        const r = lerp(1280, 0, closeAmt);
        const rimOp = (peak * 0.96).toFixed(2);
        result.camOff.z = -closeAmt * 0.85;
        result.html = `<svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="none" style="display:block">
          <defs>
            <mask id="nmIrisMask">
              <rect width="1080" height="1920" fill="white"/>
              <circle cx="540" cy="920" r="${r.toFixed(1)}" fill="black"/>
            </mask>
          </defs>
          <rect width="1080" height="1920" fill="${darkBase}" mask="url(#nmIrisMask)"/>
          <circle cx="540" cy="920" r="${Math.max(6, r).toFixed(1)}" fill="none" stroke="${accent}" stroke-width="26" opacity="${rimOp}"/>
          <circle cx="540" cy="920" r="${Math.max(4, r + 24).toFixed(1)}" fill="none" stroke="#fde047" stroke-width="8" opacity="${rimOp}"/>
        </svg>`;
      } else if (type === 'liftReveal') {
        const p1 = easeInOutCubic(clamp(u / 0.84, 0, 1));
        const p2 = easeInOutCubic(clamp((u - 0.14) / 0.86, 0, 1));
        const y1 = lerp(1960, -2100, p1);
        const y2 = lerp(1960, -2100, p2);
        result.camOff.y = dt < 0 ? -smootherstep(1 + dt / HALF_DUR) * 0.65 : (1 - smootherstep(dt / HALF_DUR)) * 0.65;
        result.html = `<svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="none" style="display:block">
          <rect x="0" y="${y1.toFixed(1)}" width="1080" height="2050" fill="${darkBase}"/>
          <rect x="0" y="${y1.toFixed(1)}" width="1080" height="16" fill="#facc15"/>
          <rect x="0" y="${y2.toFixed(1)}" width="1080" height="1950" fill="${accent}" opacity="0.90"/>
          <rect x="0" y="${(y2 + 220).toFixed(1)}" width="1080" height="1750" fill="#f8fafc" opacity="0.95"/>
        </svg>`;
      }
      break;
    }
  }

  return result;
}
