/* ============================================================================
   NEVAN NOIR STORY 2.5D v1.0 — engine/ns-art.js
   Pustaka Ilustrasi Komik Gelap Cel-Shaded Resolusi Penuh (1080x1920 / 1920x1080):
     - 8 Latar Adegan Komik Tinta Gelap Prosedural (siap pakai 100% offline!):
         1. bedroomMoonlight  — Kamar kayu + lemari ukir + kelambu + sinar bulan
         2. villageNight      — Jalan desa malam berkabut + rumah panggung + pisang
         3. bambooCorridor    — Lorong bilik bambu perspektif 1-titik + lentera gantung
         4. banyanShrine      — Pohon beringin keramat + batu sesajen + dupa & lilin
         5. dimTableDeal      — Meja uang temaram + pria cemas + bayangan raksasa
         6. lockedDoorChest   — Pintu gembok + sinar bulan miring + peti kayu terbuka
         7. vanityMirrorCrab  — Meja rias cermin antik + lampu minyak + yuyu & kacang hijau
         8. floorMirrorCoins  — Cermin bersandar di lemari ukir dekat koin di lantai papan
     - 5 Karakter Komik Foreground 2.5D Berartikulasi Halus:
         spiritChild, shadowEntity, villager, hoodedFigure, elder
     - Mendukung penuh gambar eksternal buatan AI (`scene.image` / `scene.characterImage`)!
   ============================================================================ */
import { mulberry32, clamp, lerp } from './ns-core.js';

const INK = '#0a0f14';

function strokeFill(ctx, fill, lw = 3.5, stroke = INK) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}

function drawInkGrain(ctx, w, h, seed = 77) {
  const rnd = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < 650; i++) {
    ctx.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2);
  }
  ctx.restore();
}

function drawOilLamp(ctx, cx, cy, s = 1.0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  // Halo cahaya hangat
  const gr = ctx.createRadialGradient(0, -18, 4, 0, -18, 125);
  gr.addColorStop(0, 'rgba(255, 232, 145, 0.85)');
  gr.addColorStop(0.35, 'rgba(245, 168, 66, 0.36)');
  gr.addColorStop(1, 'rgba(245, 130, 32, 0)');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.arc(0, -18, 125, 0, Math.PI * 2); ctx.fill();

  // Badan dasar lampu minyak
  ctx.beginPath();
  ctx.ellipse(0, 26, 26, 13, 0, 0, Math.PI * 2);
  strokeFill(ctx, '#475569', 3.5);
  ctx.beginPath();
  ctx.roundRect(-18, 4, 36, 20, 8);
  strokeFill(ctx, '#334155', 3.5);

  // Kaca semprong lampu minyak
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.quadraticCurveTo(-24, -22, -11, -54);
  ctx.lineTo(11, -54);
  ctx.quadraticCurveTo(24, -22, 14, 4);
  ctx.closePath();
  strokeFill(ctx, 'rgba(254, 215, 120, 0.55)', 3.2);

  // Api kuning menyala di dalam
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(10, -18, 0, -6);
  ctx.quadraticCurveTo(-10, -18, 0, -34);
  ctx.fillStyle = '#fef08a';
  ctx.fill();
  ctx.restore();
}

function drawHangingLantern(ctx, cx, cy, s = 1.0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  const gr = ctx.createRadialGradient(0, 20, 6, 0, 20, 140);
  gr.addColorStop(0, 'rgba(255, 224, 130, 0.78)');
  gr.addColorStop(0.4, 'rgba(234, 152, 52, 0.28)');
  gr.addColorStop(1, 'rgba(234, 130, 20, 0)');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.arc(0, 20, 140, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -35); ctx.lineTo(0, -8); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-22, -4, 44, 54, 14);
  strokeFill(ctx, '#f5b853', 4);
  ctx.beginPath(); ctx.roundRect(-26, -12, 52, 12, 5); strokeFill(ctx, '#1e293b', 3.5);
  ctx.beginPath(); ctx.roundRect(-24, 46, 48, 12, 5); strokeFill(ctx, '#1e293b', 3.5);
  ctx.beginPath(); ctx.arc(0, 22, 10, 0, Math.PI * 2); ctx.fillStyle = '#fef9c3'; ctx.fill();
  ctx.restore();
}

function drawWoodenPlanksFloor(ctx, w, h, yTop, vanishX = 0.5) {
  const vx = w * vanishX;
  const g = ctx.createLinearGradient(0, yTop, 0, h);
  g.addColorStop(0, '#131d26');
  g.addColorStop(0.55, '#1d2b36');
  g.addColorStop(1, '#0e161d');
  ctx.fillStyle = g;
  ctx.fillRect(0, yTop, w, h - yTop);

  ctx.strokeStyle = 'rgba(7, 11, 15, 0.72)';
  ctx.lineWidth = 3.2;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(vx + i * 32, yTop);
    ctx.lineTo(vx + i * 165, h);
    ctx.stroke();
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(7, 11, 15, 0.35)';
  for (let y = yTop + 40; y < h; y += 75) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
}

/* ============================================================================
   8 LATAR ADEGAN KOMIK GELAP CEL-SHADED
   ============================================================================ */
export const SCENE_ART = {
  // 1. Kamar Kayu + Lemari Ukir + Kelambu + Sinar Bulan
  bedroomMoonlight(ctx, w, h) {
    // Dinding kamar gelap malam
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0c141c');
    bg.addColorStop(0.45, '#172531');
    bg.addColorStop(1, '#0e171f');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    const floorY = h * 0.63;
    drawWoodenPlanksFloor(ctx, w, h, floorY, 0.52);

    // Dinding belakang
    ctx.beginPath(); ctx.rect(w * 0.22, h * 0.18, w * 0.58, floorY - h * 0.18);
    strokeFill(ctx, '#1b2b38', 4);

    // Jendela malam terbuka + bulan sabit
    const wx = w * 0.41, wy = h * 0.30, ww = w * 0.26, wh = h * 0.22;
    const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    sky.addColorStop(0, '#1e3a52'); sky.addColorStop(1, '#587d94');
    ctx.beginPath(); ctx.rect(wx, wy, ww, wh); strokeFill(ctx, sky, 5);
    ctx.fillStyle = '#e2eef5';
    ctx.beginPath(); ctx.arc(wx + ww * 0.68, wy + wh * 0.28, 22, 0, Math.PI * 2); ctx.fill();
    // Pohon kelapa luar jendela
    ctx.fillStyle = '#1b3142';
    ctx.fillRect(wx + ww * 0.14, wy + wh * 0.64, ww * 0.72, wh * 0.36);
    // Kisi-kisi jendela
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.52); ctx.lineTo(wx + ww, wy + wh * 0.52);
    ctx.stroke();

    // Sinar bulan diagonal jatuh ke lantai & tikar!
    const beam = ctx.createLinearGradient(wx + ww * 0.5, wy, w * 0.55, h * 0.88);
    beam.addColorStop(0, 'rgba(186, 225, 248, 0.30)');
    beam.addColorStop(0.65, 'rgba(148, 197, 226, 0.14)');
    beam.addColorStop(1, 'rgba(148, 197, 226, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(wx, wy + wh);
    ctx.lineTo(wx + ww, wy + wh);
    ctx.lineTo(w * 0.88, h * 0.92);
    ctx.lineTo(w * 0.18, h * 0.92);
    ctx.closePath();
    ctx.fill();

    // Tikar anyaman di lantai
    ctx.beginPath();
    ctx.moveTo(w * 0.33, floorY + 28);
    ctx.lineTo(w * 0.67, floorY + 28);
    ctx.lineTo(w * 0.79, h * 0.88);
    ctx.lineTo(w * 0.21, h * 0.88);
    ctx.closePath();
    strokeFill(ctx, '#38525e', 3.5);

    // Lemari kayu ukir besar di sisi kiri (perspektif)
    ctx.beginPath();
    ctx.moveTo(0, h * 0.14); ctx.lineTo(w * 0.27, h * 0.25);
    ctx.lineTo(w * 0.27, h * 0.74); ctx.lineTo(0, h * 0.90);
    ctx.closePath();
    strokeFill(ctx, '#282522', 5);
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.22); ctx.lineTo(w * 0.23, h * 0.29);
    ctx.lineTo(w * 0.23, h * 0.68); ctx.lineTo(w * 0.04, h * 0.78);
    ctx.closePath();
    strokeFill(ctx, '#352f29', 3.5);

    // Meja kecil + lampu minyak di sebelah lemari
    ctx.beginPath(); ctx.rect(w * 0.27, floorY - 76, w * 0.12, 86); strokeFill(ctx, '#382b20', 4);
    drawOilLamp(ctx, w * 0.33, floorY - 102, 0.72);

    // Ranjang ber-kelambu putih tembus cahaya di sisi kanan
    ctx.beginPath();
    ctx.moveTo(w * 0.73, h * 0.56); ctx.lineTo(w, h * 0.50);
    ctx.lineTo(w, h * 0.82); ctx.lineTo(w * 0.73, h * 0.72);
    ctx.closePath();
    strokeFill(ctx, '#332b24', 4.5);
    // Tirai kelambu menjuntai
    ctx.beginPath();
    ctx.moveTo(w * 0.76, h * 0.14);
    ctx.quadraticCurveTo(w * 0.72, h * 0.42, w * 0.82, h * 0.64);
    ctx.lineTo(w, h * 0.64); ctx.lineTo(w, h * 0.12);
    ctx.closePath();
    strokeFill(ctx, 'rgba(205, 224, 236, 0.36)', 3.2);

    drawInkGrain(ctx, w, h, 101);
  },

  // 2. Jalan Desa Nusantara Malam Berkabut
  villageNight(ctx, w, h) {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
    sky.addColorStop(0, '#0c131d');
    sky.addColorStop(0.55, '#1d2d3d');
    sky.addColorStop(1, '#314654');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Bulan & awan malam
    ctx.fillStyle = '#dbe9f2';
    ctx.beginPath(); ctx.arc(w * 0.28, h * 0.22, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#182635';
    ctx.beginPath(); ctx.arc(w * 0.30, h * 0.21, 30, 0, Math.PI * 2); ctx.fill();

    // Jalan tanah desa berliku
    ctx.fillStyle = '#1c262b';
    ctx.fillRect(0, h * 0.54, w, h * 0.46);
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.54);
    ctx.quadraticCurveTo(w * 0.66, h * 0.70, w * 0.76, h);
    ctx.lineTo(w * 0.10, h);
    ctx.quadraticCurveTo(w * 0.28, h * 0.72, w * 0.38, h * 0.54);
    ctx.closePath();
    strokeFill(ctx, '#2a363c', 3.5);

    // Pohon kelapa & daun pisang siluet di kanan
    const drawPalm = (px, py, sc) => {
      ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc);
      ctx.strokeStyle = '#15201e'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(0, 260); ctx.quadraticCurveTo(-24, 120, 0, 0); ctx.stroke();
      [[-150, 20], [-120, -60], [-30, -90], [90, -70], [150, 10], [100, 75]].forEach(([fx, fy]) => {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(fx * 0.55, fy - 24, fx, fy);
        ctx.quadraticCurveTo(fx * 0.5, fy + 16, 0, 12); ctx.closePath();
        strokeFill(ctx, '#1b2d26', 3.5);
      });
      ctx.restore();
    };
    drawPalm(w * 0.86, h * 0.25, 1.15);
    drawPalm(w * 0.68, h * 0.37, 0.72);

    // Rumah kampung beratap genteng di sisi kiri (2 rumah berderet)
    const drawHouse = (x, y, rw, rh, lit) => {
      ctx.beginPath(); ctx.rect(x, y + rh * 0.35, rw, rh * 0.65); strokeFill(ctx, '#2a2621', 4.5);
      // Atap genteng miring
      ctx.beginPath();
      ctx.moveTo(x - 24, y + rh * 0.40);
      ctx.lineTo(x + rw * 0.48, y);
      ctx.lineTo(x + rw + 24, y + rh * 0.40);
      ctx.closePath();
      strokeFill(ctx, '#4f2c1f', 4.5);
      // Jendela menyala hangat!
      if (lit) {
        const jx = x + rw * 0.56, jy = y + rh * 0.54;
        const gr = ctx.createRadialGradient(jx + 22, jy + 22, 6, jx + 22, jy + 22, 130);
        gr.addColorStop(0, 'rgba(255, 208, 102, 0.72)');
        gr.addColorStop(1, 'rgba(255, 165, 45, 0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(jx + 22, jy + 22, 130, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.rect(jx, jy, 44, 52); strokeFill(ctx, '#f8cc6c', 3.5);
      }
    };
    drawHouse(w * 0.24, h * 0.44, w * 0.24, h * 0.16, true);
    drawHouse(-w * 0.04, h * 0.36, w * 0.36, h * 0.27, false);

    // Pagar bambu perspektif kiri & kanan
    ctx.strokeStyle = '#2d3b37'; ctx.lineWidth = 7;
    for (let x = 20; x < w * 0.34; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, h * 0.60); ctx.lineTo(x, h * 0.74); ctx.stroke();
    }
    for (let x = w * 0.72; x < w; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, h * 0.61); ctx.lineTo(x, h * 0.78); ctx.stroke();
    }

    drawInkGrain(ctx, w, h, 202);
  },

  // 3. Lorong Bilik Bambu Gelap Perspektif 1-Titik + Lentera Gantung (Khas Adegan Tuyul!)
  bambooCorridor(ctx, w, h) {
    ctx.fillStyle = '#0c131a'; ctx.fillRect(0, 0, w, h);
    const rx = w * 0.24, ry = h * 0.24, rw = w * 0.52, rh = h * 0.42;

    // Lantai papan lorong
    drawWoodenPlanksFloor(ctx, w, h, ry + rh, 0.5);

    // Plafon balok kayu gelap
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w, 0);
    ctx.lineTo(rx + rw, ry); ctx.lineTo(rx, ry);
    ctx.closePath();
    strokeFill(ctx, '#111a22', 4);
    for (let i = 1; i <= 5; i++) {
      const f = i / 6;
      const yy = lerp(0, ry, f);
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(lerp(0, rx, f), yy); ctx.lineTo(lerp(w, rx + rw, f), yy); ctx.stroke();
    }

    // Dinding kiri & kanan bilik bambu anyaman
    const drawSideWall = (isRight) => {
      const x0 = isRight ? w : 0;
      const x1 = isRight ? rx + rw : rx;
      ctx.beginPath();
      ctx.moveTo(x0, 0); ctx.lineTo(x1, ry);
      ctx.lineTo(x1, ry + rh); ctx.lineTo(x0, h);
      ctx.closePath();
      strokeFill(ctx, '#1b2933', 5);

      // Tiang kayu vertikal perspektif
      [0.24, 0.58, 0.85].forEach((f) => {
        const px = lerp(x0, x1, f);
        const topY = lerp(0, ry, f);
        const botY = lerp(h, ry + rh, f);
        ctx.fillStyle = '#141e26';
        ctx.fillRect(px - 14, topY, 28, botY - topY);
        ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.strokeRect(px - 14, topY, 28, botY - topY);
      });
    };
    drawSideWall(false);
    drawSideWall(true);

    // Dinding ujung & pintu kayu sedikit terbuka dengan cahaya remang
    ctx.beginPath(); ctx.rect(rx, ry, rw, rh); strokeFill(ctx, '#16212b', 5);
    const dx = w * 0.40, dy = ry + rh * 0.18, dw = w * 0.20, dh = rh * 0.82;
    ctx.beginPath(); ctx.rect(dx, dy, dw, dh); strokeFill(ctx, '#25211e', 4.5);
    // Celah cahaya dari balik pintu
    ctx.fillStyle = 'rgba(255, 206, 110, 0.45)';
    ctx.fillRect(dx + dw * 0.47, dy + 8, 8, dh - 14);

    // Lentera minyak gantung kiri & kanan!
    drawHangingLantern(ctx, w * 0.21, h * 0.44, 0.92);
    drawHangingLantern(ctx, w * 0.79, h * 0.44, 0.82);

    drawInkGrain(ctx, w, h, 303);
  },

  // 4. Pohon Beringin Keramat + Sesajen + Orang Berlutut
  banyanShrine(ctx, w, h) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0a1218'); bg.addColorStop(0.55, '#192a33'); bg.addColorStop(1, '#10181d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Tanah keramat
    ctx.beginPath(); ctx.rect(0, h * 0.66, w, h * 0.34); strokeFill(ctx, '#182428', 0);

    // Batang & akar gantung beringin raksasa membingkai kiri-kanan
    ctx.fillStyle = '#1c2b2c';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w * 0.34, 0);
    ctx.quadraticCurveTo(w * 0.22, h * 0.42, w * 0.32, h * 0.72);
    ctx.lineTo(0, h * 0.82); ctx.closePath();
    strokeFill(ctx, '#1d2d2e', 5);

    ctx.beginPath();
    ctx.moveTo(w, 0); ctx.lineTo(w * 0.66, 0);
    ctx.quadraticCurveTo(w * 0.76, h * 0.44, w * 0.68, h * 0.72);
    ctx.lineTo(w, h * 0.82); ctx.closePath();
    strokeFill(ctx, '#182628', 5);

    // Akar gantung vertikal
    ctx.strokeStyle = '#121d20'; ctx.lineWidth = 7;
    for (let x = w * 0.14; x < w * 0.88; x += 58) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + 12, h * 0.22, x - 6, h * 0.46); ctx.stroke();
    }

    // Batu keramat / altar tengah
    ctx.beginPath();
    ctx.roundRect(w * 0.24, h * 0.60, w * 0.42, h * 0.13, 18);
    strokeFill(ctx, '#2b3a3e', 4.5);
    ctx.beginPath();
    ctx.moveTo(w * 0.29, h * 0.60);
    ctx.quadraticCurveTo(w * 0.30, h * 0.43, w * 0.39, h * 0.44);
    ctx.quadraticCurveTo(w * 0.48, h * 0.46, w * 0.47, h * 0.60);
    ctx.closePath();
    strokeFill(ctx, '#35484d', 4.5);

    // Lilin & mangkuk dupa menyala terang!
    drawOilLamp(ctx, w * 0.54, h * 0.59, 0.78);
    // Koin/bunga sesajen tersebar
    ctx.fillStyle = '#eab308';
    [[0.32, 0.74], [0.40, 0.76], [0.48, 0.75], [0.58, 0.73]].forEach(([cx, cy]) => {
      ctx.beginPath(); ctx.ellipse(w * cx, h * cy, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
    });

    // Siluet seseorang berlutut di depan batu keramat (kanan bawah)
    ctx.beginPath();
    ctx.arc(w * 0.73, h * 0.64, 34, 0, Math.PI * 2);
    strokeFill(ctx, '#1b242c', 4.5);
    ctx.beginPath();
    ctx.moveTo(w * 0.65, h * 0.68);
    ctx.quadraticCurveTo(w * 0.73, h * 0.66, w * 0.84, h * 0.71);
    ctx.lineTo(w * 0.88, h * 0.86);
    ctx.lineTo(w * 0.62, h * 0.86);
    ctx.closePath();
    strokeFill(ctx, '#1c252e', 4.5);

    drawInkGrain(ctx, w, h, 404);
  },

  // 5. Meja Uang Temaram + Pria Cemas + Bayangan Raksasa
  dimTableDeal(ctx, w, h) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0d151d'); bg.addColorStop(0.5, '#1b2c38'); bg.addColorStop(1, '#101820');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Dinding papan kayu belakang + jendela bilik
    ctx.beginPath(); ctx.rect(w * 0.14, h * 0.18, w * 0.72, h * 0.44); strokeFill(ctx, '#20313d', 4.5);
    ctx.beginPath(); ctx.rect(w * 0.36, h * 0.24, w * 0.38, h * 0.24); strokeFill(ctx, '#29404e', 4);

    // Bayangan makhluk gelap raksasa di dinding belakang!
    ctx.save();
    ctx.fillStyle = 'rgba(8, 13, 18, 0.82)';
    ctx.beginPath();
    ctx.arc(w * 0.56, h * 0.31, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.42, h * 0.56);
    ctx.quadraticCurveTo(w * 0.40, h * 0.37, w * 0.56, h * 0.36);
    ctx.quadraticCurveTo(w * 0.72, h * 0.37, w * 0.74, h * 0.58);
    ctx.closePath();
    ctx.fill();
    // Mata putih menyala samar pada bayangan!
    ctx.fillStyle = '#e2f1f8';
    ctx.beginPath();
    ctx.arc(w * 0.53, h * 0.31, 6, 0, Math.PI * 2);
    ctx.arc(w * 0.59, h * 0.31, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Pria duduk cemas di kiri-tengah
    ctx.beginPath(); ctx.roundRect(w * 0.16, h * 0.53, w * 0.34, h * 0.22, 34); strokeFill(ctx, '#293742', 5);
    ctx.beginPath(); ctx.roundRect(w * 0.25, h * 0.40, w * 0.16, h * 0.13, 38); strokeFill(ctx, '#7f8c8d', 4.5);
    // Rambut & ekspresi tegang
    ctx.beginPath(); ctx.arc(w * 0.33, h * 0.42, w * 0.085, Math.PI, 0); strokeFill(ctx, '#141a21', 4);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(w * 0.30, h * 0.46, 5, 0, Math.PI * 2); ctx.arc(w * 0.36, h * 0.46, 5, 0, Math.PI * 2); ctx.fill();

    // Meja kayu perspektif di depan penuh uang & koin!
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.70); ctx.lineTo(w * 0.96, h * 0.70);
    ctx.lineTo(w, h * 0.94); ctx.lineTo(0, h * 0.94);
    ctx.closePath();
    strokeFill(ctx, '#383028', 5);

    // Lembaran uang & koin emas di atas meja
    ctx.fillStyle = '#7c8b78';
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(w * (0.36 + i * 0.05), h * (0.76 + (i % 2) * 0.02));
      ctx.rotate(-0.18 + i * 0.12);
      ctx.beginPath(); ctx.rect(-38, -18, 76, 36); strokeFill(ctx, '#81917a', 2.8);
      ctx.restore();
    }
    ctx.fillStyle = '#d4a64a';
    [[0.58, 0.79], [0.62, 0.80], [0.66, 0.78], [0.54, 0.81]].forEach(([cx, cy]) => {
      ctx.beginPath(); ctx.ellipse(w * cx, h * cy, 12, 6, 0, 0, Math.PI * 2); strokeFill(ctx, '#d4a64a', 2);
    });

    // Lampu minyak menyala di pojok kanan meja
    drawOilLamp(ctx, w * 0.80, h * 0.72, 1.05);
    drawInkGrain(ctx, w, h, 505);
  },

  // 6. Pintu Terkunci + Sinar Bulan + Peti Uang Terbuka
  lockedDoorChest(ctx, w, h) {
    ctx.fillStyle = '#0e1720'; ctx.fillRect(0, 0, w, h);
    const fy = h * 0.64;
    drawWoodenPlanksFloor(ctx, w, h, fy, 0.45);

    // Dinding kayu + pintu terkunci gembok di kiri
    ctx.beginPath(); ctx.rect(0, h * 0.14, w, fy - h * 0.14); strokeFill(ctx, '#1b2b36', 4.5);
    ctx.beginPath(); ctx.rect(w * 0.14, h * 0.28, w * 0.34, fy - h * 0.28); strokeFill(ctx, '#282522', 5);
    // Gembok besi
    ctx.beginPath(); ctx.roundRect(w * 0.28, h * 0.47, 36, 42, 8); strokeFill(ctx, '#475569', 3.5);

    // Lampu minyak di rak dinding kanan
    ctx.beginPath(); ctx.rect(w * 0.56, h * 0.45, w * 0.16, 16); strokeFill(ctx, '#382a1e', 3.5);
    drawOilLamp(ctx, w * 0.64, h * 0.42, 0.78);

    // Sinar bulan miring
    const beam = ctx.createLinearGradient(0, h * 0.55, w * 0.72, h * 0.88);
    beam.addColorStop(0, 'rgba(176, 218, 242, 0.25)');
    beam.addColorStop(1, 'rgba(176, 218, 242, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, h * 0.62); ctx.lineTo(w * 0.52, h * 0.62); ctx.lineTo(w * 0.78, h * 0.90); ctx.lineTo(0, h * 0.90); ctx.closePath(); ctx.fill();

    // Meja + peti uang kayu terbuka di kanan bawah
    ctx.beginPath(); ctx.rect(w * 0.36, h * 0.67, w * 0.58, h * 0.08); strokeFill(ctx, '#352a20', 4.5);
    ctx.beginPath(); ctx.rect(w * 0.54, h * 0.60, w * 0.28, h * 0.09); strokeFill(ctx, '#473628', 4.5);
    // Tutup peti terbuka miring
    ctx.beginPath();
    ctx.moveTo(w * 0.54, h * 0.60); ctx.lineTo(w * 0.60, h * 0.53);
    ctx.lineTo(w * 0.88, h * 0.53); ctx.lineTo(w * 0.82, h * 0.60);
    ctx.closePath();
    strokeFill(ctx, '#382b20', 4);

    drawInkGrain(ctx, w, h, 606);
  },

  // 7. Meja Rias Antik + Cermin + Lampu Minyak + Yuyu (Kepiting) & Kacang Hijau (Khas Referensi!)
  vanityMirrorCrab(ctx, w, h) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0f1820'); bg.addColorStop(0.5, '#1d2d39'); bg.addColorStop(1, '#121a21');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Bingkai cermin oval berukir antik di atas
    ctx.beginPath(); ctx.ellipse(w * 0.44, h * 0.34, w * 0.30, h * 0.20, 0, 0, Math.PI * 2);
    strokeFill(ctx, '#5c432b', 6);
    const mir = ctx.createLinearGradient(w * 0.16, h * 0.16, w * 0.72, h * 0.54);
    mir.addColorStop(0, '#5a7685'); mir.addColorStop(0.5, '#3b5260'); mir.addColorStop(1, '#263945');
    ctx.beginPath(); ctx.ellipse(w * 0.44, h * 0.34, w * 0.25, h * 0.165, 0, 0, Math.PI * 2);
    strokeFill(ctx, mir, 4.5);
    // Garis kilau kaca cermin
    ctx.strokeStyle = 'rgba(226, 242, 250, 0.22)'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(w * 0.28, h * 0.26); ctx.lineTo(w * 0.54, h * 0.44); ctx.stroke();

    // Permukaan meja rias kayu di bawah
    ctx.beginPath();
    ctx.moveTo(0, h * 0.54); ctx.lineTo(w, h * 0.54);
    ctx.lineTo(w, h); ctx.lineTo(0, h);
    ctx.closePath();
    strokeFill(ctx, '#473626', 5);

    // Lampu minyak menyala besar di kanan!
    drawOilLamp(ctx, w * 0.85, h * 0.54, 1.38);

    // Mangkuk tanah liat berisi kepiting sungai (yuyu) di kiri!
    ctx.beginPath(); ctx.ellipse(w * 0.28, h * 0.65, w * 0.21, h * 0.075, 0, 0, Math.PI * 2);
    strokeFill(ctx, '#8c5334', 5);
    ctx.beginPath(); ctx.ellipse(w * 0.28, h * 0.64, w * 0.175, h * 0.055, 0, 0, Math.PI * 2);
    strokeFill(ctx, '#66402a', 3.5);
    // Ilustrasi kepiting / yuyu
    ctx.beginPath(); ctx.ellipse(w * 0.28, h * 0.635, 62, 34, 0, 0, Math.PI * 2);
    strokeFill(ctx, '#4d5d48', 4);
    // Capit & kaki kepiting
    ctx.strokeStyle = '#3b4a37'; ctx.lineWidth = 8;
    [-1, 1].forEach((s) => {
      ctx.beginPath(); ctx.moveTo(w * 0.28 + s * 46, h * 0.62); ctx.quadraticCurveTo(w * 0.28 + s * 90, h * 0.60, w * 0.28 + s * 76, h * 0.66); ctx.stroke();
      for (let k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.moveTo(w * 0.28 + s * 48, h * 0.635 + k * 8); ctx.lineTo(w * 0.28 + s * 92, h * 0.65 + k * 10); ctx.stroke();
      }
    });

    // Tampah anyaman bambu berisi ribuan biji kacang hijau di kanan!
    ctx.beginPath(); ctx.ellipse(w * 0.72, h * 0.72, w * 0.25, h * 0.095, 0, 0, Math.PI * 2);
    strokeFill(ctx, '#b8965c', 5);
    ctx.beginPath(); ctx.ellipse(w * 0.72, h * 0.715, w * 0.215, h * 0.075, 0, 0, Math.PI * 2);
    strokeFill(ctx, '#8a7348', 3.5);
    const rnd = mulberry32(888);
    for (let i = 0; i < 240; i++) {
      const ang = rnd() * Math.PI * 2;
      const rad = Math.sqrt(rnd()) * 0.88;
      const bx = w * 0.72 + Math.cos(ang) * (w * 0.19) * rad;
      const by = h * 0.715 + Math.sin(ang) * (h * 0.062) * rad;
      ctx.fillStyle = i % 3 === 0 ? '#5c7c48' : '#3f5c34';
      ctx.beginPath(); ctx.ellipse(bx, by, 6, 4.5, rnd() * 3, 0, Math.PI * 2); ctx.fill();
    }

    drawInkGrain(ctx, w, h, 707);
  },

  // 8. Cermin Bersandar Dekat Simpanan Uang di Lantai Papan
  floorMirrorCoins(ctx, w, h) {
    ctx.fillStyle = '#0e1720'; ctx.fillRect(0, 0, w, h);
    const fy = h * 0.62;
    drawWoodenPlanksFloor(ctx, w, h, fy, 0.55);

    // Lemari kayu antik belakang
    ctx.beginPath(); ctx.rect(w * 0.06, h * 0.26, w * 0.56, fy - h * 0.24); strokeFill(ctx, '#282624', 5);
    ctx.beginPath(); ctx.rect(w * 0.11, h * 0.32, w * 0.46, fy - h * 0.34); strokeFill(ctx, '#33312e', 3.5);

    // Sinar bulan miring ke cermin
    const beam = ctx.createLinearGradient(w * 0.75, h * 0.20, w * 0.20, h * 0.90);
    beam.addColorStop(0, 'rgba(180, 224, 245, 0.24)');
    beam.addColorStop(1, 'rgba(180, 224, 245, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(w * 0.45, h * 0.20); ctx.lineTo(w, h * 0.20); ctx.lineTo(w * 0.65, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

    // Cermin berbingkai kayu bersandar miring di lantai!
    ctx.save();
    ctx.translate(w * 0.34, h * 0.62);
    ctx.rotate(-0.14);
    ctx.beginPath(); ctx.roundRect(-105, -165, 210, 290, 12); strokeFill(ctx, '#4f3b2a', 5.5);
    ctx.beginPath(); ctx.roundRect(-84, -142, 168, 246, 6); strokeFill(ctx, '#587280', 4);
    ctx.restore();

    // Piring kecil koin di depan cermin
    ctx.beginPath(); ctx.ellipse(w * 0.24, h * 0.77, 88, 36, 0, 0, Math.PI * 2); strokeFill(ctx, '#4d4136', 4);
    ctx.fillStyle = '#cfa048';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.ellipse(w * 0.21 + (i % 4) * 20, h * 0.765 + Math.floor(i / 4) * 10, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
    }

    drawInkGrain(ctx, w, h, 808);
  },
};

/* ============================================================================
   5 KARAKTER KOMIK GELAP FOREGROUND 2.5D (BERGERAK HALUS DI 60FPS!)
   ============================================================================ */
export function drawNoirCharacter(ctx, type, cx, cy, scale, t, opts = {}) {
  const breathe = Math.sin(t * 2.4) * 6;
  const sway = Math.sin(t * 1.45) * 0.032;
  const armSway = Math.sin(t * 1.9) * 0.06;

  ctx.save();
  ctx.translate(cx, cy + breathe);
  ctx.scale(scale, scale);
  ctx.rotate(sway);

  if (type === 'spiritChild') {
    // Aura pucat dingin bercahaya di belakang sosok!
    const aura = ctx.createRadialGradient(0, -10, 24, 0, 10, 210);
    aura.addColorStop(0, 'rgba(215, 232, 245, 0.42)');
    aura.addColorStop(0.55, 'rgba(150, 185, 210, 0.14)');
    aura.addColorStop(1, 'rgba(150, 185, 210, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 10, 210, 0, Math.PI * 2); ctx.fill();

    const skin = opts.skinColor || '#c5ced6';
    const skinSh = '#9ba8b5';

    // Kaki kurus mungil
    ctx.beginPath(); ctx.roundRect(-42, 118, 28, 86, 12); strokeFill(ctx, skin, 4.5);
    ctx.beginPath(); ctx.roundRect(14, 118, 28, 86, 12); strokeFill(ctx, skin, 4.5);

    // Lengan kiri & kanan merentang pelan
    ctx.save(); ctx.translate(-44, 10); ctx.rotate(0.45 + armSway);
    ctx.beginPath(); ctx.roundRect(-14, 0, 26, 106, 12); strokeFill(ctx, skin, 4.5);
    ctx.restore();
    ctx.save(); ctx.translate(44, 10); ctx.rotate(-0.45 - armSway);
    ctx.beginPath(); ctx.roundRect(-12, 0, 26, 106, 12); strokeFill(ctx, skin, 4.5);
    ctx.restore();

    // Tubuh kecil
    ctx.beginPath();
    ctx.moveTo(-42, -4); ctx.lineTo(42, -4);
    ctx.lineTo(48, 92); ctx.lineTo(-48, 92);
    ctx.closePath();
    strokeFill(ctx, skin, 4.5);

    // Celana pendek usang robek di tepi bawah!
    ctx.beginPath();
    ctx.moveTo(-50, 82); ctx.lineTo(50, 82);
    ctx.lineTo(56, 142); ctx.lineTo(26, 134); ctx.lineTo(14, 146);
    ctx.lineTo(0, 124); ctx.lineTo(-14, 146); ctx.lineTo(-28, 134); ctx.lineTo(-56, 142);
    ctx.closePath();
    strokeFill(ctx, opts.shortsColor || '#7a664f', 4.5);

    // Kepala plontos bulat besar dengan sedikit anggukan!
    ctx.save();
    ctx.translate(0, -74);
    ctx.rotate(Math.sin(t * 1.1) * 0.045);
    ctx.beginPath(); ctx.ellipse(0, 0, 68, 76, 0, 0, Math.PI * 2); strokeFill(ctx, skin, 5);
    // Shading sisi kepala
    ctx.beginPath(); ctx.arc(0, 0, 64, -0.3, 1.4); ctx.strokeStyle = skinSh; ctx.lineWidth = 6; ctx.stroke();

    // Mata gelap cekung misterius (sedikit berkedip pelan)
    const blink = (t % 4.6) > 4.46 ? 0.25 : 1.0;
    ctx.fillStyle = '#182028';
    ctx.beginPath(); ctx.ellipse(-24, 8, 15, 11 * blink, 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(24, 8, 15, 11 * blink, -0.14, 0, Math.PI * 2); ctx.fill();
    // Kilau kecil samar di pupil
    if (blink > 0.5) {
      ctx.fillStyle = 'rgba(200, 225, 240, 0.45)';
      ctx.beginPath(); ctx.arc(-21, 5, 3, 0, Math.PI * 2); ctx.arc(21, 5, 3, 0, Math.PI * 2); ctx.fill();
    }
    // Senyum tipis misterius
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 26, 20, 0.22, Math.PI - 0.22); ctx.stroke();
    ctx.restore();
  } else if (type === 'shadowEntity') {
    // Sosok bayangan gelap tinggi dengan mata menyala
    const aura = ctx.createRadialGradient(0, -20, 10, 0, -20, 210);
    aura.addColorStop(0, 'rgba(15, 23, 35, 0.85)');
    aura.addColorStop(1, 'rgba(15, 23, 35, 0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -20, 210, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#090e14';
    ctx.beginPath(); ctx.arc(0, -90, 58, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-78, 180); ctx.quadraticCurveTo(-84, -20, 0, -40);
    ctx.quadraticCurveTo(84, -20, 78, 180); ctx.closePath();
    ctx.fill();
    // Mata kuning/putih menyala
    ctx.fillStyle = opts.eyeColor || '#fde047';
    ctx.beginPath(); ctx.ellipse(-20, -90, 10, 5, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20, -90, 10, 5, -0.15, 0, Math.PI * 2); ctx.fill();
  } else {
    // Hooded mystery silhouette
    ctx.beginPath();
    ctx.moveTo(-72, 185); ctx.quadraticCurveTo(-76, -30, 0, -135);
    ctx.quadraticCurveTo(76, -30, 72, 185); ctx.closePath();
    strokeFill(ctx, '#1b2630', 5);
    ctx.beginPath(); ctx.ellipse(0, -72, 34, 42, 0, 0, Math.PI * 2); strokeFill(ctx, '#0b1016', 3.5);
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(-12, -76, 4.5, 0, Math.PI * 2); ctx.arc(12, -76, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}

export function renderProceduralScene(sceneName, w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const fn = SCENE_ART[sceneName] || SCENE_ART.bedroomMoonlight;
  fn(ctx, w, h);
  return c;
}
