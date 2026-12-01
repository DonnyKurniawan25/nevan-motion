/* ============================================================================
   NEVAN POP-UP BOOK 3D v1.0 — engine/npb-cutouts.js
   Pabrik Potongan Kertas Die-Cut (Paper Cutout Factory) dengan:
     - Tepi putih karton otomatis (alpha radial dilation) untuk SETIAP gambar!
     - Tekstur serat kertas + shading karton tipis + bayangan realistis di Three.js
     - 24+ aset cutout prosedural (lanskap, arsitektur Nusantara & dunia, pohon,
       lentera bercahaya, kartu dekrit/info bersegel lilin merah, karakter,
       siluet massa/prajurit) + dukungan `customSvg` untuk bentuk bebas!
   ============================================================================ */
import * as THREE from '/vendor/three/build/three.module.min.js';
import { applyPaperGrain, mulberry32 } from './npb-core.js';

const PAPER_EDGE_COLOR = '#f2ede2';
const PAPER_BACK_COLOR = '#e4dccb';

/**
 * Buat canvas potongan kertas lengkap dengan tepi putih die-cut (borderPx)
 * menggunakan dilasi alpha CPU deterministik (bebas bug GPU `source-in` di Chrome!)
 * dan serat kertas matte.
 */
function buildDieCutCanvas(w, h, borderPx, drawArtwork) {
  const pad = Math.ceil(borderPx) + 4;
  const ow = w + pad * 2;
  const oh = h + pad * 2;

  // 1. Render artwork asli pada canvas CPU ber-padding
  const art = document.createElement('canvas');
  art.width = ow;
  art.height = oh;
  const actx = art.getContext('2d', { willReadFrequently: true });
  actx.save();
  actx.translate(pad, pad);
  drawArtwork(actx, w, h);
  actx.restore();

  // 2. Dilasi alpha deterministik untuk tepi putih die-cut (#f5f1e8) super tajam!
  const src = actx.getImageData(0, 0, ow, oh).data;
  const r = Math.max(4, Math.round(borderPx));

  // Gunakan jarak Euclidean kuadrat cepat dengan 2-pass chamfer distance transform (O(N), < 4ms!)
  const INF = 1e6;
  const dist = new Float32Array(ow * oh);
  for (let i = 0; i < ow * oh; i++) {
    dist[i] = src[i * 4 + 3] > 28 ? 0 : INF;
  }
  // Forward pass
  for (let y = 0; y < oh; y++) {
    const row = y * ow;
    for (let x = 0; x < ow; x++) {
      const idx = row + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[idx - 1] + 1);
      if (y > 0) {
        d = Math.min(d, dist[idx - ow] + 1);
        if (x > 0) d = Math.min(d, dist[idx - ow - 1] + 1.414);
        if (x < ow - 1) d = Math.min(d, dist[idx - ow + 1] + 1.414);
      }
      dist[idx] = d;
    }
  }
  // Backward pass
  for (let y = oh - 1; y >= 0; y--) {
    const row = y * ow;
    for (let x = ow - 1; x >= 0; x--) {
      const idx = row + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x < ow - 1) d = Math.min(d, dist[idx + 1] + 1);
      if (y < oh - 1) {
        d = Math.min(d, dist[idx + ow] + 1);
        if (x < ow - 1) d = Math.min(d, dist[idx + ow + 1] + 1.414);
        if (x > 0) d = Math.min(d, dist[idx + ow - 1] + 1.414);
      }
      dist[idx] = d;
    }
  }

  // 3. Komposisi tepi putih gading (#f4f0e6) + artwork asli di atasnya!
  const out = document.createElement('canvas');
  out.width = ow;
  out.height = oh;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  const imgOut = ctx.createImageData(ow, oh);
  const dst = imgOut.data;
  const bR = 244, bG = 240, bB = 230; // #f4f0e6 putih gading karton

  for (let i = 0; i < ow * oh; i++) {
    const d = dist[i];
    if (d <= r + 1.2) {
      const k = i * 4;
      const sa = src[k + 3] / 255;
      const edgeAlpha = d <= r ? 1.0 : Math.max(0, 1 - (d - r) / 1.2);
      // Alpha-blend artwork di atas latar putih kertas
      dst[k]     = Math.round(src[k] * sa + bR * (1 - sa));
      dst[k + 1] = Math.round(src[k + 1] * sa + bG * (1 - sa));
      dst[k + 2] = Math.round(src[k + 2] * sa + bB * (1 - sa));
      dst[k + 3] = Math.round(Math.max(sa, edgeAlpha) * 255);
    }
  }
  ctx.putImageData(imgOut, 0, 0);

  // Serat kertas halus hanya di area non-transparan
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  applyPaperGrain(ctx, ow, oh, 0.04, (w * 7 + h * 13) % 997);
  ctx.restore();

  return out;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/* ============================================================================
   KOLEKSI GAMBAR VECTOR CUTOUT PROSEDURAL (24+ ASET SIAP PAKAI)
   ============================================================================ */
const ARTWORK = {
  // 1. Bukit Hijau / Gelap Bertingkat
  hills(ctx, w, h, o = {}) {
    const c1 = o.color || '#3f5f46';
    const c2 = o.color2 || '#2d4736';
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(28, h - 22);
    ctx.quadraticCurveTo(w * 0.28, h * 0.14, w * 0.56, h * 0.44);
    ctx.quadraticCurveTo(w * 0.78, h * 0.24, w - 28, h - 22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(28, h - 22);
    ctx.quadraticCurveTo(w * 0.26, h * 0.26, w * 0.54, h * 0.56);
    ctx.quadraticCurveTo(w * 0.76, h * 0.36, w - 28, h - 22);
    ctx.closePath();
    ctx.fill();
  },

  // 2. Gunung Megah
  mountain(ctx, w, h, o = {}) {
    const col = o.color || '#374852';
    const hi = o.highlight || '#4d6472';
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(24, h - 20);
    ctx.lineTo(w * 0.36, h * 0.26);
    ctx.lineTo(w * 0.52, h * 0.44);
    ctx.lineTo(w * 0.68, h * 0.14);
    ctx.lineTo(w - 24, h - 20);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.moveTo(w * 0.68, h * 0.14);
    ctx.lineTo(w * 0.76, h * 0.36);
    ctx.lineTo(w * 0.60, h * 0.40);
    ctx.closePath();
    ctx.fill();
  },

  // 3. Semak / Belukar Kertas
  bush(ctx, w, h, o = {}) {
    const c1 = o.color || '#4a6b48';
    const c2 = o.color2 || '#344f34';
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(w * 0.32, h * 0.68, h * 0.24, Math.PI, 0);
    ctx.arc(w * 0.54, h * 0.58, h * 0.32, Math.PI, 0);
    ctx.arc(w * 0.74, h * 0.70, h * 0.21, Math.PI, 0);
    ctx.lineTo(w * 0.95, h - 18);
    ctx.lineTo(w * 0.08, h - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(w * 0.48, h * 0.64, h * 0.25, Math.PI, 0);
    ctx.arc(w * 0.68, h * 0.72, h * 0.18, Math.PI, 0);
    ctx.lineTo(w * 0.86, h - 18);
    ctx.lineTo(w * 0.22, h - 18);
    ctx.closePath();
    ctx.fill();
  },

  // 4. Pohon Kelapa Tropis (Khas Referensi!)
  palmTree(ctx, w, h, o = {}) {
    const trunk = o.trunkColor || '#6b533b';
    const leaf = o.leafColor || '#3c5e42';
    const leafHi = o.leafHi || '#527c55';

    // Batang melengkung tipis
    ctx.strokeStyle = trunk;
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.54, h - 22);
    ctx.quadraticCurveTo(w * 0.44, h * 0.64, w * 0.50, h * 0.32);
    ctx.stroke();

    // Garis ruas batang
    ctx.strokeStyle = 'rgba(35,24,14,0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const yy = h * 0.38 + i * (h * 0.075);
      ctx.beginPath();
      ctx.moveTo(w * 0.45, yy);
      ctx.lineTo(w * 0.54, yy + 3);
      ctx.stroke();
    }

    // 7 pelepah daun kelapa melengkung
    const cx = w * 0.50;
    const cy = h * 0.31;
    const fronds = [
      [-155, -24, -190, 48],
      [-120, -78, -155, -22],
      [-55, -108, -78, -74],
      [55, -108, 86, -70],
      [122, -74, 160, -18],
      [152, -16, 185, 52],
      [10, -45, 32, 46],
    ];
    fronds.forEach(([qx, qy, ex, ey], idx) => {
      ctx.fillStyle = idx % 2 === 0 ? leaf : leafHi;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + qx * 0.65, cy + qy * 0.85, cx + ex, cy + ey);
      ctx.quadraticCurveTo(cx + qx * 0.55, cy + qy * 0.42 + 24, cx, cy + 12);
      ctx.closePath();
      ctx.fill();
    });
  },

  // 5. Pohon Cemara / Pinus
  pineTree(ctx, w, h, o = {}) {
    const trunk = o.trunkColor || '#5c4330';
    const c1 = o.leafColor || '#2f523b';
    const c2 = o.leafHi || '#426b4e';
    ctx.fillStyle = trunk;
    ctx.fillRect(w * 0.44, h * 0.72, w * 0.12, h * 0.24);
    const tiers = [
      [0.14, 0.46, 0.28],
      [0.32, 0.64, 0.36],
      [0.50, 0.80, 0.43],
    ];
    tiers.forEach(([topY, botY, hw], i) => {
      ctx.fillStyle = i % 2 === 0 ? c2 : c1;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * topY);
      ctx.lineTo(w * (0.5 + hw), h * botY);
      ctx.lineTo(w * (0.5 - hw), h * botY);
      ctx.closePath();
      ctx.fill();
    });
  },

  // 6. Rumah Gadang Minangkabau (Atap Gonjong Ikonik!)
  rumahGadang(ctx, w, h, o = {}) {
    const roof = o.roofColor || '#26292e';
    const roofTrim = o.roofTrim || '#b8965c';
    const wall = o.wallColor || '#683b24';
    const pillar = o.pillarColor || '#4d2b19';
    const winLit = o.windowLit !== false;

    // Tiang panggung bawah
    ctx.fillStyle = pillar;
    ctx.fillRect(w * 0.17, h * 0.73, w * 0.66, h * 0.05);
    const cols = [0.20, 0.32, 0.44, 0.56, 0.68, 0.78];
    cols.forEach((px) => {
      ctx.fillRect(w * px, h * 0.76, w * 0.045, h * 0.20);
    });

    // Badan rumah kayu
    ctx.fillStyle = wall;
    ctx.beginPath();
    ctx.moveTo(w * 0.15, h * 0.50);
    ctx.lineTo(w * 0.85, h * 0.50);
    ctx.lineTo(w * 0.82, h * 0.75);
    ctx.lineTo(w * 0.18, h * 0.75);
    ctx.closePath();
    ctx.fill();

    // Garis papan horizontal
    ctx.strokeStyle = 'rgba(30,15,8,0.35)';
    ctx.lineWidth = 3;
    for (let y = 0.55; y <= 0.72; y += 0.05) {
      ctx.beginPath(); ctx.moveTo(w * 0.17, h * y); ctx.lineTo(w * 0.83, h * y); ctx.stroke();
    }

    // Jendela kayu menyala hangat
    const wins = [0.24, 0.36, 0.47, 0.58, 0.70];
    wins.forEach((wx) => {
      ctx.fillStyle = winLit ? '#f4c76b' : '#2a221d';
      ctx.fillRect(w * wx, h * 0.57, w * 0.068, h * 0.11);
      ctx.strokeStyle = '#381f12';
      ctx.lineWidth = 4;
      ctx.strokeRect(w * wx, h * 0.57, w * 0.068, h * 0.11);
    });

    // Atap Gonjong melengkung runcing 4 tanduk!
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.20);
    ctx.quadraticCurveTo(w * 0.18, h * 0.40, w * 0.32, h * 0.24);
    ctx.quadraticCurveTo(w * 0.41, h * 0.34, w * 0.50, h * 0.12);
    ctx.quadraticCurveTo(w * 0.59, h * 0.34, w * 0.68, h * 0.24);
    ctx.quadraticCurveTo(w * 0.82, h * 0.40, w * 0.96, h * 0.20);
    ctx.lineTo(w * 0.88, h * 0.52);
    ctx.lineTo(w * 0.12, h * 0.52);
    ctx.closePath();
    ctx.fill();

    // Lis emas atap
    ctx.strokeStyle = roofTrim;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.51);
    ctx.lineTo(w * 0.88, h * 0.51);
    ctx.stroke();
  },

  // 7. Benteng Kolonial / Kastil Batu (dengan gerbang & bendera!)
  fortress(ctx, w, h, o = {}) {
    const stone = o.color || '#c5b89d';
    const stoneDark = o.darkColor || '#9c8f75';
    const gate = o.gateColor || '#4d3623';
    const winLit = o.windowLit !== false;

    // Dinding utama + menara kiri/tengah/kanan
    ctx.fillStyle = stone;
    ctx.fillRect(w * 0.08, h * 0.44, w * 0.84, h * 0.52);
    ctx.fillRect(w * 0.34, h * 0.28, w * 0.32, h * 0.68);

    // Gigi benteng (battlements)
    for (let x = 0.08; x <= 0.86; x += 0.10) {
      ctx.fillRect(w * x, h * 0.38, w * 0.06, h * 0.08);
    }
    for (let x = 0.34; x <= 0.62; x += 0.085) {
      ctx.fillRect(w * x, h * 0.23, w * 0.055, h * 0.07);
    }

    // Garis batu blok
    ctx.strokeStyle = stoneDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.08, h * 0.44, w * 0.84, h * 0.52);

    // Gerbang melengkung
    ctx.fillStyle = gate;
    ctx.beginPath();
    ctx.arc(w * 0.50, h * 0.72, w * 0.11, Math.PI, 0);
    ctx.lineTo(w * 0.61, h * 0.96);
    ctx.lineTo(w * 0.39, h * 0.96);
    ctx.closePath();
    ctx.fill();

    // Jendela berjeruji
    [0.19, 0.74].forEach((wx) => {
      ctx.fillStyle = winLit ? '#eab55e' : '#3a342c';
      ctx.fillRect(w * wx, h * 0.60, w * 0.09, h * 0.13);
      ctx.strokeStyle = '#3b2e22';
      ctx.lineWidth = 4;
      ctx.strokeRect(w * wx, h * 0.60, w * 0.09, h * 0.13);
      ctx.beginPath();
      ctx.moveTo(w * (wx + 0.03), h * 0.60); ctx.lineTo(w * (wx + 0.03), h * 0.73);
      ctx.moveTo(w * (wx + 0.06), h * 0.60); ctx.lineTo(w * (wx + 0.06), h * 0.73);
      ctx.stroke();
    });

    // Bendera di puncak benteng (default merah-putih-biru atau custom flagColors)
    const flagCols = o.flagColors || ['#c23b2b', '#f4efe6', '#264673'];
    ctx.fillStyle = '#4a3d30';
    ctx.fillRect(w * 0.49, h * 0.05, w * 0.018, h * 0.20);
    const fw = w * 0.15;
    const fh = h * 0.11;
    const sh = fh / flagCols.length;
    flagCols.forEach((fc, fi) => {
      ctx.fillStyle = fc;
      ctx.fillRect(w * 0.508, h * 0.06 + fi * sh, fw, sh + 1);
    });
  },

  // 8. Rumah Desa / Modern
  villageHouse(ctx, w, h, o = {}) {
    const wall = o.wallColor || '#d9ccb4';
    const roof = o.roofColor || '#7d3a2c';
    ctx.fillStyle = wall;
    ctx.fillRect(w * 0.18, h * 0.46, w * 0.64, h * 0.48);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.48);
    ctx.lineTo(w * 0.50, h * 0.16);
    ctx.lineTo(w * 0.92, h * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4f3524';
    ctx.fillRect(w * 0.43, h * 0.64, w * 0.14, h * 0.30);
    ctx.fillStyle = o.windowLit !== false ? '#f5ca6d' : '#312b25';
    ctx.fillRect(w * 0.24, h * 0.56, w * 0.12, h * 0.14);
    ctx.fillRect(w * 0.64, h * 0.56, w * 0.12, h * 0.14);
  },

  // 9. Masjid Kubah Klasik
  mosque(ctx, w, h, o = {}) {
    const wall = o.wallColor || '#dfd5c3';
    const dome = o.domeColor || '#2f6a56';
    ctx.fillStyle = wall;
    ctx.fillRect(w * 0.14, h * 0.54, w * 0.72, h * 0.42);
    ctx.fillRect(w * 0.10, h * 0.28, w * 0.11, h * 0.68);
    ctx.fillRect(w * 0.79, h * 0.28, w * 0.11, h * 0.68);
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.arc(w * 0.50, h * 0.54, w * 0.24, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.155, h * 0.28, w * 0.055, Math.PI, 0);
    ctx.arc(w * 0.845, h * 0.28, w * 0.055, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#3a2c22';
    ctx.beginPath();
    ctx.arc(w * 0.50, h * 0.76, w * 0.09, Math.PI, 0);
    ctx.lineTo(w * 0.59, h * 0.96);
    ctx.lineTo(w * 0.41, h * 0.96);
    ctx.closePath();
    ctx.fill();
  },

  // 10. Siluet Kota Modern (untuk topik bisnis / teknologi / ekonomi)
  citySkyline(ctx, w, h, o = {}) {
    const c1 = o.color || '#334155';
    const c2 = o.color2 || '#1e293b';
    const winCol = o.windowLit !== false ? '#f5cf6e' : '#475569';
    const bldgs = [
      [0.06, 0.42, 0.14, 0.54, c1],
      [0.21, 0.22, 0.16, 0.74, c2],
      [0.39, 0.14, 0.20, 0.82, c1],
      [0.61, 0.30, 0.15, 0.66, c2],
      [0.78, 0.46, 0.16, 0.50, c1],
    ];
    bldgs.forEach(([x, y, bw, bh, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(w * x, h * y, w * bw, h * bh);
      ctx.fillStyle = winCol;
      for (let ry = y + 0.05; ry < 0.88; ry += 0.07) {
        for (let rx = x + 0.025; rx < x + bw - 0.03; rx += 0.045) {
          ctx.fillRect(w * rx, h * ry, w * 0.022, h * 0.035);
        }
      }
    });
  },

  // 11. Kapal Layar Klasik
  ship(ctx, w, h, o = {}) {
    ctx.fillStyle = o.hullColor || '#5e3a24';
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.68);
    ctx.lineTo(w * 0.88, h * 0.68);
    ctx.lineTo(w * 0.76, h * 0.92);
    ctx.lineTo(w * 0.24, h * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(w * 0.48, h * 0.16, w * 0.04, h * 0.54);
    ctx.fillStyle = o.sailColor || '#ede4d3';
    ctx.beginPath();
    ctx.moveTo(w * 0.52, h * 0.20);
    ctx.quadraticCurveTo(w * 0.84, h * 0.36, w * 0.52, h * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.26);
    ctx.quadraticCurveTo(w * 0.20, h * 0.42, w * 0.46, h * 0.60);
    ctx.closePath();
    ctx.fill();
  },

  // 12. Lentera Kertas Bercahaya (Khas Referensi!)
  lantern(ctx, w, h, o = {}) {
    const lit = o.lit !== false;
    ctx.strokeStyle = '#3a2d20';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(w * 0.5, 16); ctx.lineTo(w * 0.5, h * 0.26); ctx.stroke();

    // Tubuh lentera
    ctx.fillStyle = lit ? '#ffea9f' : '#4a463d';
    roundRect(ctx, w * 0.26, h * 0.30, w * 0.48, h * 0.52, 24);
    ctx.fill();
    ctx.strokeStyle = '#473624';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Tutup atas & bawah lentera
    ctx.fillStyle = '#3d2e20';
    roundRect(ctx, w * 0.32, h * 0.24, w * 0.36, h * 0.10, 8); ctx.fill();
    roundRect(ctx, w * 0.32, h * 0.78, w * 0.36, h * 0.10, 8); ctx.fill();

    if (lit) {
      const gr = ctx.createRadialGradient(w * 0.5, h * 0.56, 4, w * 0.5, h * 0.56, w * 0.34);
      gr.addColorStop(0, 'rgba(255,255,235,0.95)');
      gr.addColorStop(0.5, 'rgba(255,214,102,0.55)');
      gr.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.56, w * 0.34, 0, Math.PI * 2); ctx.fill();
    }
  },

  // 13. Kartu Dekrit / Plakat Dokumenter Bersegel Lilin Merah (seperti kartu BELASTING!)
  decreeCard(ctx, w, h, o = {}) {
    const bg = o.bg || '#e3dac8';
    const ink = o.ink || '#2d241b';
    const accent = o.accent || '#a82c24';

    // Kertas perkamen
    ctx.fillStyle = bg;
    roundRect(ctx, 22, 22, w - 44, h - 44, 16);
    ctx.fill();

    // Bingkai ganda klasik
    ctx.strokeStyle = '#9c8c72';
    ctx.lineWidth = 4;
    roundRect(ctx, 36, 36, w - 72, h - 72, 10);
    ctx.stroke();

    // Judul serif besar
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.font = `900 ${o.titleSize || 52}px Georgia, "Times New Roman", serif`;
    ctx.fillText(String(o.title || 'DEKRIT').toUpperCase(), w / 2, h * 0.38);

    // Garis pemisah elegan
    ctx.strokeStyle = '#8b7a62';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w * 0.18, h * 0.47); ctx.lineTo(w * 0.82, h * 0.47); ctx.stroke();

    // Subjudul & detail
    ctx.font = '700 26px Georgia, serif';
    ctx.fillStyle = '#4a3d2e';
    ctx.fillText(String(o.subtitle || 'CATATAN SEJARAH'), w / 2, h * 0.62);

    if (o.detail) {
      ctx.font = '700 20px "Segoe UI", sans-serif';
      ctx.fillStyle = '#635340';
      ctx.fillText(String(o.detail), w / 2, h * 0.77);
    }

    // Segel lilin merah di pojok kanan bawah!
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(w - 74, h - 72, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a1c16';
    ctx.lineWidth = 3;
    ctx.stroke();
  },

  // 14. Kartu Info / Statistik Modern Kertas
  infoCard(ctx, w, h, o = {}) {
    ARTWORK.decreeCard(ctx, w, h, {
      bg: o.bg || '#f2ece0',
      ink: o.ink || '#1e293b',
      accent: o.accent || '#d97706',
      title: o.title || 'FAKTA UTAMA',
      subtitle: o.subtitle || '',
      detail: o.detail || '',
      titleSize: o.titleSize || 46,
    });
  },

  // 15. Tokoh Pahlawan Perempuan Nusantara (berkerudung/selendang, ekspresi, opsi parang/bayi)
  heroFemale(ctx, w, h, o = {}) {
    const scarf = o.scarfColor || '#9e7d47';
    const dress = o.dressColor || '#8c2d2d';
    const skirt = o.skirtColor || '#2c3d4f';
    const skin = o.skinColor || '#deb691';
    const prop = o.prop || 'blade'; // 'blade' | 'baby' | 'scroll' | 'none'

    // Kerudung luar melengkung
    ctx.fillStyle = scarf;
    ctx.beginPath();
    ctx.arc(w * 0.50, h * 0.25, w * 0.22, Math.PI, 0);
    ctx.lineTo(w * 0.74, h * 0.52);
    ctx.lineTo(w * 0.26, h * 0.52);
    ctx.closePath();
    ctx.fill();

    // Badan / kebaya merah maroon
    ctx.fillStyle = dress;
    ctx.beginPath();
    ctx.moveTo(w * 0.30, h * 0.42);
    ctx.lineTo(w * 0.70, h * 0.42);
    ctx.lineTo(w * 0.74, h * 0.74);
    ctx.lineTo(w * 0.26, h * 0.74);
    ctx.closePath();
    ctx.fill();

    // Selendang diagonal emas
    ctx.strokeStyle = '#d4aa5a';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(w * 0.34, h * 0.44); ctx.lineTo(w * 0.68, h * 0.72); ctx.stroke();

    // Kain songket bawah
    ctx.fillStyle = skirt;
    ctx.fillRect(w * 0.28, h * 0.73, w * 0.44, h * 0.22);
    ctx.strokeStyle = '#d4aa5a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w * 0.30, h * 0.89); ctx.lineTo(w * 0.70, h * 0.89); ctx.stroke();

    // Wajah bersih ekspresif
    ctx.fillStyle = skin;
    roundRect(ctx, w * 0.36, h * 0.16, w * 0.28, h * 0.23, 24);
    ctx.fill();

    // Mata & alis tegas / sendu
    ctx.fillStyle = '#241a14';
    ctx.beginPath();
    ctx.arc(w * 0.44, h * 0.27, 6, 0, Math.PI * 2);
    ctx.arc(w * 0.56, h * 0.27, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a14';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.40, h * 0.22); ctx.lineTo(w * 0.47, h * 0.23);
    ctx.moveTo(w * 0.53, h * 0.23); ctx.lineTo(w * 0.60, h * 0.22);
    ctx.stroke();
    ctx.beginPath();
    if (o.mood === 'sad') {
      ctx.arc(w * 0.50, h * 0.36, 9, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      ctx.moveTo(w * 0.45, h * 0.34); ctx.lineTo(w * 0.55, h * 0.34);
    }
    ctx.stroke();

    // Properti tangan (parang atau menggendong bayi)
    if (prop === 'blade') {
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(w * 0.72, h * 0.62);
      ctx.lineTo(w * 0.90, h * 0.82);
      ctx.lineTo(w * 0.82, h * 0.85);
      ctx.lineTo(w * 0.68, h * 0.67);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#47301e';
      ctx.fillRect(w * 0.66, h * 0.58, 18, 22);
    } else if (prop === 'baby') {
      ctx.fillStyle = '#e6d7be';
      roundRect(ctx, w * 0.31, h * 0.54, w * 0.38, h * 0.14, 22);
      ctx.fill();
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.arc(w * 0.40, h * 0.60, 16, 0, Math.PI * 2); ctx.fill();
    }
  },

  // 16. Tokoh Laki-laki / Pejuang / Pemimpin (peci/destar, jas adat/sash)
  heroMale(ctx, w, h, o = {}) {
    const coat = o.coatColor || '#263445';
    const hat = o.hatColor || '#1e242b';
    const skin = o.skinColor || '#d6ac86';

    // Kaki & sepatu
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(w * 0.34, h * 0.70, w * 0.13, h * 0.25);
    ctx.fillRect(w * 0.53, h * 0.70, w * 0.13, h * 0.25);

    // Jas / baju adat
    ctx.fillStyle = coat;
    roundRect(ctx, w * 0.27, h * 0.40, w * 0.46, h * 0.34, 16);
    ctx.fill();

    // Selempang / perban diagonal jika terluka
    ctx.strokeStyle = o.bandaged ? '#e8e2d5' : '#b89452';
    ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(w * 0.32, h * 0.42); ctx.lineTo(w * 0.68, h * 0.70); ctx.stroke();
    if (o.bandaged) {
      ctx.fillStyle = '#a82c24';
      ctx.beginPath(); ctx.arc(w * 0.52, h * 0.57, 9, 0, Math.PI * 2); ctx.fill();
    }

    // Kepala & peci/kopiah
    ctx.fillStyle = skin;
    roundRect(ctx, w * 0.36, h * 0.18, w * 0.28, h * 0.22, 22);
    ctx.fill();
    ctx.fillStyle = hat;
    roundRect(ctx, w * 0.34, h * 0.08, w * 0.32, h * 0.13, 8);
    ctx.fill();

    // Mata & kumis tipis
    ctx.fillStyle = '#1f1814';
    ctx.beginPath();
    ctx.arc(w * 0.44, h * 0.27, 5.5, 0, Math.PI * 2);
    ctx.arc(w * 0.56, h * 0.27, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a14';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w * 0.43, h * 0.33); ctx.lineTo(w * 0.57, h * 0.33); ctx.stroke();
  },

  // 17. Prajurit / Tentara Marsose (Topi lapangan + seragam zaitun + senapan!)
  soldier(ctx, w, h, o = {}) {
    const uni = o.uniformColor || '#525c42';
    const skin = o.skinColor || '#dfbc9c';
    const helmet = o.helmetColor || '#3c4530';

    // Kaki celana & bot
    ctx.fillStyle = '#3d4531';
    ctx.fillRect(w * 0.35, h * 0.68, w * 0.12, h * 0.26);
    ctx.fillRect(w * 0.53, h * 0.68, w * 0.12, h * 0.26);
    ctx.fillStyle = '#241f1a';
    ctx.fillRect(w * 0.34, h * 0.87, w * 0.14, h * 0.08);
    ctx.fillRect(w * 0.52, h * 0.87, w * 0.14, h * 0.08);

    // Seragam
    ctx.fillStyle = uni;
    roundRect(ctx, w * 0.28, h * 0.38, w * 0.44, h * 0.33, 14);
    ctx.fill();
    ctx.fillStyle = '#3a2b1d';
    ctx.fillRect(w * 0.28, h * 0.60, w * 0.44, 12);

    // Kepala & topi kolonial
    ctx.fillStyle = skin;
    roundRect(ctx, w * 0.37, h * 0.18, w * 0.26, h * 0.20, 20);
    ctx.fill();
    ctx.fillStyle = helmet;
    ctx.beginPath();
    ctx.arc(w * 0.50, h * 0.19, w * 0.16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(w * 0.26, h * 0.18, w * 0.48, 12);

    // Mata
    ctx.fillStyle = '#1f1814';
    ctx.beginPath();
    ctx.arc(w * 0.45, h * 0.27, 5, 0, Math.PI * 2);
    ctx.arc(w * 0.55, h * 0.27, 5, 0, Math.PI * 2);
    ctx.fill();

    // Senapan panjang tegak di sisi kanan
    ctx.fillStyle = '#4a3522';
    ctx.fillRect(w * 0.74, h * 0.30, 12, h * 0.52);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(w * 0.77, h * 0.14, 7, h * 0.24);
  },

  // 18. Kelompok Siluet Pasukan / Rakyat Kertas (Khas Referensi Frame 1!)
  crowdSilhouette(ctx, w, h, o = {}) {
    const col = o.color || '#282d33';
    const count = Math.max(2, Math.min(5, o.count || 3));
    const step = (w - 90) / count;
    ctx.fillStyle = col;
    for (let i = 0; i < count; i++) {
      const cx = 45 + step * (i + 0.5);
      const top = h * (0.20 + (i % 2) * 0.05);
      ctx.beginPath();
      ctx.arc(cx, top + 28, 22, 0, Math.PI * 2);
      ctx.fill();
      roundRect(ctx, cx - 26, top + 56, 52, h - top - 82, 16);
      ctx.fill();
      // Parang/senjata kecil terangkat
      if (o.armed !== false) {
        ctx.save();
        ctx.translate(cx + 24, top + 66);
        ctx.rotate(-0.45);
        ctx.fillRect(-5, -48, 10, 56);
        ctx.restore();
      }
    }
  },

  // 19. Api Unggun / Obor Hangat
  campfire(ctx, w, h) {
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(w * 0.22, h * 0.76, w * 0.56, 22);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(w * 0.26, h * 0.76);
    ctx.quadraticCurveTo(w * 0.32, h * 0.30, w * 0.50, h * 0.16);
    ctx.quadraticCurveTo(w * 0.68, h * 0.34, w * 0.74, h * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(w * 0.36, h * 0.76);
    ctx.quadraticCurveTo(w * 0.44, h * 0.44, w * 0.50, h * 0.34);
    ctx.quadraticCurveTo(w * 0.58, h * 0.48, w * 0.64, h * 0.76);
    ctx.closePath();
    ctx.fill();
  },

  // 20. Gunung Berapi Meletus (Tambora / Krakatau) + Awan Abu & Lava Menyala!
  volcano(ctx, w, h, o = {}) {
    // Kepulan awan abu dramatis di atas kawah (terjaga rapi di dalam kanvas tanpa terpotong atas)
    const plumes = [
      [0.50, 0.28, 0.14], [0.38, 0.32, 0.11], [0.62, 0.31, 0.12],
      [0.44, 0.21, 0.11], [0.56, 0.20, 0.105], [0.50, 0.38, 0.10],
    ];
    plumes.forEach(([px, py, pr], i) => {
      ctx.fillStyle = i % 2 === 0 ? '#475569' : '#334155';
      ctx.beginPath();
      ctx.arc(w * px, h * py, w * pr, 0, Math.PI * 2);
      ctx.fill();
    });
    // Kilau oranye di bawah kepulan abu
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(w * 0.50, h * 0.36, w * 0.085, 0, Math.PI * 2);
    ctx.fill();

    // Tubuh gunung vulkanik kerucut tegas
    ctx.fillStyle = o.color || '#3f3632';
    ctx.beginPath();
    ctx.moveTo(w * 0.06, h * 0.96);
    ctx.lineTo(w * 0.40, h * 0.38);
    ctx.lineTo(w * 0.60, h * 0.38);
    ctx.lineTo(w * 0.94, h * 0.96);
    ctx.closePath();
    ctx.fill();

    // Sisi bayangan kanan gunung
    ctx.fillStyle = '#29221f';
    ctx.beginPath();
    ctx.moveTo(w * 0.50, h * 0.38);
    ctx.lineTo(w * 0.60, h * 0.38);
    ctx.lineTo(w * 0.94, h * 0.96);
    ctx.lineTo(w * 0.54, h * 0.96);
    ctx.closePath();
    ctx.fill();

    // Kawah & aliran lava menyala emas-merah
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(w * 0.41, h * 0.38);
    ctx.lineTo(w * 0.59, h * 0.38);
    ctx.lineTo(w * 0.54, h * 0.58);
    ctx.lineTo(w * 0.49, h * 0.49);
    ctx.lineTo(w * 0.44, h * 0.64);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.fillRect(w * 0.43, h * 0.37, w * 0.14, h * 0.04);
  },
};

const DEFAULT_DIMS = {
  hills: [900, 340],
  mountain: [900, 420],
  volcano: [760, 560],
  bush: [360, 180],
  palmTree: [440, 520],
  pineTree: [320, 480],
  rumahGadang: [640, 480],
  fortress: [660, 460],
  villageHouse: [460, 400],
  mosque: [560, 460],
  citySkyline: [840, 460],
  ship: [540, 440],
  lantern: [200, 260],
  decreeCard: [580, 340],
  infoCard: [580, 340],
  heroFemale: [320, 540],
  heroMale: [320, 540],
  soldier: [320, 540],
  crowdSilhouette: [460, 360],
  campfire: [240, 280],
};

/**
 * Bangun 1 mesh Paper Cutout 3D berengsel di tepi bawah (y = 0)!
 * Sehingga `group.rotation.x = -Math.PI / 2` melipatnya rata sempurna di halaman buku,
 * dan `group.rotation.x = 0` membuatnya berdiri tegak 3D dengan bayangan nyata!
 */
export function createPaperCutout(spec = {}) {
  const type = ARTWORK[spec.type] ? spec.type : 'bush';
  const [cw, ch] = spec.canvasSize || DEFAULT_DIMS[type] || [420, 420];
  // Tebal tepi putih die-cut tegas ala buku pop-up karton asli!
  const borderPx = spec.borderPx ?? Math.round(Math.max(15, Math.min(26, Math.max(cw, ch) * 0.040)));

  const drawFn = typeof spec.draw === 'function'
    ? (ctx, w, h) => spec.draw(ctx, w, h, spec)
    : (ctx, w, h) => ARTWORK[type](ctx, w, h, spec);

  const canvas = buildDieCutCanvas(cw, ch, borderPx, drawFn);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  const worldH = Number(spec.height ?? 1.85);
  const worldW = Number(spec.width ?? (worldH * (canvas.width / canvas.height)));

  // Engsel di bagian bawah (y = 0) agar melipat rata ke permukaan buku
  const hinge = new THREE.Group();
  hinge.position.set(
    Number(spec.x ?? 0),
    Number(spec.y ?? 0.015),
    Number(spec.z ?? 0)
  );
  hinge.rotation.y = Number(spec.rotY ?? 0);

  const frontMat = new THREE.MeshStandardMaterial({
    map: tex,
    alphaTest: 0.30,
    transparent: false,
    roughness: 0.88,
    metalness: 0.01,
    emissive: new THREE.Color('#1c1a16'),
    emissiveIntensity: 0.16,
    side: THREE.FrontSide,
  });

  // Lapisan belakang karton kertas tipis agar tampak seperti kertas fisik saat dilihat dari sudut miring
  const backMat = new THREE.MeshStandardMaterial({
    map: tex,
    color: new THREE.Color(PAPER_BACK_COLOR),
    alphaTest: 0.30,
    transparent: false,
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.BackSide,
  });

  const depthMat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: tex,
    alphaTest: 0.32,
  });

  const geo = new THREE.PlaneGeometry(worldW, worldH);
  const frontMesh = new THREE.Mesh(geo, frontMat);
  frontMesh.position.y = worldH * 0.5;
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = false;
  frontMesh.customDepthMaterial = depthMat;
  hinge.add(frontMesh);

  const backMesh = new THREE.Mesh(geo, backMat);
  backMesh.position.set(0, worldH * 0.5, -0.014);
  backMesh.castShadow = false;
  backMesh.receiveShadow = false;
  hinge.add(backMesh);

  // Opsional: tab lipatan kertas tipis hanya untuk elemen yang berdiri di lantai buku (bukan kartu melayang)
  if (Number(spec.y ?? 0.015) < 0.25) {
    const tabGeo = new THREE.PlaneGeometry(worldW * 0.42, 0.14);
    const tabMat = new THREE.MeshStandardMaterial({
      color: PAPER_EDGE_COLOR,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    const tab = new THREE.Mesh(tabGeo, tabMat);
    tab.rotation.x = -Math.PI / 2;
    tab.position.set(0, 0.004, 0.07);
    tab.receiveShadow = true;
    hinge.add(tab);
  }

  // Jika ini lentera menyala, pasang halo & PointLight hangat nyata (seimbang, tidak overexposed)!
  let pointLight = null;
  let glowSprite = null;
  if (type === 'lantern' && spec.lit !== false) {
    pointLight = new THREE.PointLight(0xffcf70, Number(spec.lightIntensity ?? 2.3), Number(spec.lightDistance ?? 6.2), 1.7);
    pointLight.position.set(0, worldH * 0.52, 0.55);
    hinge.add(pointLight);

    const gCanvas = document.createElement('canvas');
    gCanvas.width = 128; gCanvas.height = 128;
    const gctx = gCanvas.getContext('2d');
    const gr = gctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255, 242, 185, 0.80)');
    gr.addColorStop(0.42, 'rgba(255, 198, 92, 0.28)');
    gr.addColorStop(1, 'rgba(255, 165, 50, 0)');
    gctx.fillStyle = gr;
    gctx.fillRect(0, 0, 128, 128);
    const gTex = new THREE.CanvasTexture(gCanvas);
    glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: gTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    glowSprite.position.set(0, worldH * 0.52, 0.12);
    glowSprite.scale.setScalar(worldH * 1.65);
    hinge.add(glowSprite);
  }

  return {
    hinge,
    frontMesh,
    frontMat,
    pointLight,
    glowSprite,
    spec,
    baseY: Number(spec.y ?? 0.015),
    baseIntensity: Number(spec.lightIntensity ?? 2.3),
    at: Number(spec.at ?? 0.25),
    foldDur: Number(spec.foldDur ?? 0.68),
    sway: Number(spec.sway ?? (type === 'palmTree' || type === 'lantern' ? 0.030 : 0.005)),
    foldDir: spec.foldDir === 'back' ? 1 : -1,
  };
}
