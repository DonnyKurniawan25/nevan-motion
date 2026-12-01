// Nevan Ink Scroll — Offline Procedural Sumi-e Ink Wash & Rice-Paper Painting Library
// Provides zero-asset offline Sumi-e landscapes when custom AI illustrations (assets/*.jpg) aren't provided.
(function (global) {
  'use strict';

  function drawInkWashBlob(ctx, x, y, r, alpha, seed) {
    const rnd = global.ISCore.seededRandom(seed || 101);
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const ox = (rnd() - 0.5) * r * 0.62;
      const oy = (rnd() - 0.5) * r * 0.52;
      const rr = r * (0.48 + rnd() * 0.62);
      const grad = ctx.createRadialGradient(x + ox, y + oy, rr * 0.06, x + ox, y + oy, rr);
      grad.addColorStop(0, `rgba(26, 25, 22, ${alpha * (0.55 + rnd() * 0.35)})`);
      grad.addColorStop(0.60, `rgba(56, 53, 46, ${alpha * 0.28})`);
      grad.addColorStop(1, 'rgba(56, 53, 46, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x + ox, y + oy, rr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSumiTree(ctx, x, y, h, alpha, seed) {
    const rnd = global.ISCore.seededRandom(seed);
    ctx.save();
    ctx.strokeStyle = `rgba(26, 25, 22, ${alpha})`;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2.5, h * 0.045);
    const lean = (rnd() - 0.5) * h * 0.22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 0.5, y - h * 0.5, x + lean, y - h);
    ctx.stroke();

    // Crisp calligraphic Sumi-e branch & leaf brush strokes (no blurry blobs)
    for (let b = 0; b < 9; b++) {
      const tPos = 0.42 + (b / 9) * 0.56;
      const bx = x + lean * tPos;
      const by = y - h * tPos;
      const dir = b % 2 === 0 ? 1 : -1;
      const blen = h * (0.20 + rnd() * 0.24);
      const ex = bx + dir * blen;
      const ey = by - blen * (0.12 + rnd() * 0.28);
      ctx.lineWidth = Math.max(1.5, h * 0.016);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + ex) * 0.5, by - blen * 0.14, ex, ey);
      ctx.stroke();
      // Crisp pointed ink leaves along each branch
      for (let lf = 0; lf < 7; lf++) {
        const lx = bx + (ex - bx) * (0.35 + rnd() * 0.72) + (rnd() - 0.5) * blen * 0.25;
        const ly = by + (ey - by) * (0.35 + rnd() * 0.72) + (rnd() - 0.5) * blen * 0.22;
        const ang = (rnd() - 0.5) * 1.8;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.fillStyle = `rgba(24, 23, 20, ${alpha * (0.52 + rnd() * 0.42)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, h * (0.04 + rnd() * 0.04), h * (0.012 + rnd() * 0.012), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawSilhouetteDog(ctx, x, y, s, flip) {
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.fillStyle = '#141311';
    // Lean body
    ctx.beginPath();
    ctx.ellipse(0, 0, 14 * s, 5.2 * s, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // Neck + pointed head + ears
    ctx.beginPath();
    ctx.moveTo(9 * s, -2 * s);
    ctx.lineTo(16 * s, -11 * s);
    ctx.lineTo(23 * s, -10 * s);
    ctx.lineTo(19 * s, -5 * s);
    ctx.lineTo(13 * s, 1 * s);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(15 * s, -11 * s);
    ctx.lineTo(14 * s, -17 * s);
    ctx.lineTo(18 * s, -12 * s);
    ctx.fill();
    // Legs + curved tail
    ctx.strokeStyle = '#141311';
    ctx.lineWidth = Math.max(1.8, 2.6 * s);
    ctx.lineCap = 'round';
    [[-10, 2, -14, 15], [-6, 3, -4, 15], [7, 2, 11, 15], [10, 2, 16, 13]].forEach(([x0, y0, x1, y1]) => {
      ctx.beginPath();
      ctx.moveTo(x0 * s, y0 * s);
      ctx.lineTo(x1 * s, y1 * s);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(-13 * s, -1 * s);
    ctx.quadraticCurveTo(-22 * s, -6 * s, -24 * s, -11 * s);
    ctx.stroke();
    ctx.restore();
  }

  function drawPaperGround(ctx, W, H) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#DED7C5');
    bg.addColorStop(0.48, '#ECE7D8');
    bg.addColorStop(1, '#D3CAB5');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
  }

  function renderPreset(ctx, W, H, preset, t) {
    drawPaperGround(ctx, W, H);
    const sc = Math.min(W, H) / 1080;

    if (preset === 'moonSilhouette') {
      // Iconic Sumi-e Full Moon with Blooming Ink Halo + Hunter & Hounds Silhouette + Misty Borneo River Hut!
      const mx = W * 0.52;
      const my = H * 0.34;
      const mr = Math.min(W, H) * 0.21;

      // Expressive radial watercolor cloud petals around the white full moon
      const rnd = global.ISCore.seededRandom(808);
      for (let i = 0; i < 22; i++) {
        const ang = (i / 22) * Math.PI * 2 + (rnd() - 0.5) * 0.22;
        const dist = mr * (0.98 + rnd() * 0.42);
        const bx = mx + Math.cos(ang) * dist;
        const by = my + Math.sin(ang) * dist;
        const br = mr * (0.28 + rnd() * 0.32);
        const g = ctx.createRadialGradient(bx, by, br * 0.08, bx, by, br);
        g.addColorStop(0, `rgba(34, 32, 28, ${0.42 + rnd() * 0.28})`);
        g.addColorStop(0.65, `rgba(68, 64, 56, ${0.18 + rnd() * 0.14})`);
        g.addColorStop(1, 'rgba(68, 64, 56, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }

      // Luminous parchment-white full moon disc
      const moonGrad = ctx.createRadialGradient(mx, my, mr * 0.1, mx, my, mr);
      moonGrad.addColorStop(0, '#FCFBF5');
      moonGrad.addColorStop(0.85, '#F5F1E3');
      moonGrad.addColorStop(1, '#E6E0CE');
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();

      // Misty ink ridge inside lower moon
      ctx.save();
      ctx.fillStyle = '#191815';
      ctx.beginPath();
      ctx.moveTo(mx - mr * 0.82, my + mr * 0.72);
      ctx.quadraticCurveTo(mx, my + mr * 0.50, mx + mr * 0.84, my + mr * 0.74);
      ctx.quadraticCurveTo(mx, my + mr * 1.02, mx - mr * 0.82, my + mr * 0.72);
      ctx.fill();

      // Hunter silhouette with tall spear on the moonlit crest
      const hx = mx - mr * 0.05;
      const hy = my + mr * 0.58;
      ctx.fillRect(hx - 7 * sc, hy - 54 * sc, 14 * sc, 34 * sc);
      ctx.beginPath();
      ctx.arc(hx, hy - 64 * sc, 9 * sc, 0, Math.PI * 2);
      ctx.fill();
      // Legs & spear
      ctx.strokeStyle = '#141311';
      ctx.lineWidth = 4.5 * sc;
      ctx.beginPath();
      ctx.moveTo(hx - 3 * sc, hy - 22 * sc); ctx.lineTo(hx - 9 * sc, hy + 4 * sc);
      ctx.moveTo(hx + 3 * sc, hy - 22 * sc); ctx.lineTo(hx + 8 * sc, hy + 4 * sc);
      ctx.stroke();
      ctx.lineWidth = 3.0 * sc;
      ctx.beginPath();
      ctx.moveTo(hx - 18 * sc, hy + 2 * sc);
      ctx.lineTo(hx - 22 * sc, hy - 115 * sc);
      ctx.stroke();
      // 4 silhouetted hunting hounds beside him
      drawSilhouetteDog(ctx, mx - mr * 0.44, hy - 2 * sc, 0.72 * sc, false);
      drawSilhouetteDog(ctx, mx + mr * 0.25, hy - 5 * sc, 0.76 * sc, false);
      drawSilhouetteDog(ctx, mx + mr * 0.49, hy + 2 * sc, 0.68 * sc, true);
      ctx.restore();

      // Distant misty mountain ridges
      for (let layer = 0; layer < 3; layer++) {
        const yBase = H * (0.60 + layer * 0.08);
        ctx.fillStyle = `rgba(42, 40, 35, ${0.14 + layer * 0.11})`;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += W / 16) {
          const n = Math.sin(x * 0.005 + layer * 2.1) * H * 0.045 + Math.cos(x * 0.011 - layer) * H * 0.025;
          ctx.lineTo(x, yBase + n);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
      }

      // Shimmering ink-wash jungle river winding through lower valley
      ctx.save();
      const riv = ctx.createLinearGradient(0, H * 0.74, 0, H);
      riv.addColorStop(0, 'rgba(244, 240, 226, 0.85)');
      riv.addColorStop(1, 'rgba(182, 174, 155, 0.72)');
      ctx.fillStyle = riv;
      ctx.beginPath();
      ctx.moveTo(W * 0.35, H * 0.74);
      ctx.quadraticCurveTo(W * 0.66, H * 0.80, W * 0.50, H);
      ctx.lineTo(W * 0.05, H);
      ctx.quadraticCurveTo(W * 0.38, H * 0.82, W * 0.28, H * 0.74);
      ctx.closePath();
      ctx.fill();
      // Water ripple strokes
      ctx.strokeStyle = 'rgba(42, 40, 34, 0.35)';
      ctx.lineWidth = 2.2 * sc;
      for (let r = 0; r < 14; r++) {
        const ry = H * (0.78 + r * 0.015);
        const rx = W * (0.28 + Math.sin(r * 1.4 + t * 0.4) * 0.14);
        ctx.beginPath();
        ctx.moveTo(rx - 45 * sc, ry);
        ctx.lineTo(rx + 45 * sc, ry);
        ctx.stroke();
      }
      ctx.restore();

      // Traditional Borneo wooden stilt house on left river bank
      const sx = W * 0.27;
      const sy = H * 0.77;
      ctx.save();
      ctx.fillStyle = 'rgba(30, 28, 24, 0.86)';
      ctx.strokeStyle = '#181714';
      ctx.lineWidth = 4 * sc;
      // Stilts
      [-85, -35, 35, 85].forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(sx + ox * sc, sy);
        ctx.lineTo(sx + ox * sc, sy + 64 * sc);
        ctx.stroke();
      });
      // Walls + thatch roof
      ctx.fillRect(sx - 92 * sc, sy - 58 * sc, 184 * sc, 60 * sc);
      ctx.beginPath();
      ctx.moveTo(sx - 128 * sc, sy - 54 * sc);
      ctx.lineTo(sx - 44 * sc, sy - 118 * sc);
      ctx.lineTo(sx + 56 * sc, sy - 118 * sc);
      ctx.lineTo(sx + 132 * sc, sy - 54 * sc);
      ctx.closePath();
      ctx.fill();
      // Crossed traditional Borneo gable horns
      ctx.lineWidth = 5 * sc;
      ctx.beginPath();
      ctx.moveTo(sx - 56 * sc, sy - 134 * sc); ctx.lineTo(sx - 30 * sc, sy - 104 * sc);
      ctx.moveTo(sx - 30 * sc, sy - 134 * sc); ctx.lineTo(sx - 56 * sc, sy - 104 * sc);
      ctx.moveTo(sx + 44 * sc, sy - 134 * sc); ctx.lineTo(sx + 70 * sc, sy - 104 * sc);
      ctx.moveTo(sx + 70 * sc, sy - 134 * sc); ctx.lineTo(sx + 44 * sc, sy - 104 * sc);
      ctx.stroke();
      ctx.restore();

      // Foreground lush rainforest ink trees framing left & right banks
      drawSumiTree(ctx, W * 0.08, H * 0.88, H * 0.25, 0.78, 901);
      drawSumiTree(ctx, W * 0.88, H * 0.86, H * 0.28, 0.82, 902);
      drawSumiTree(ctx, W * 0.74, H * 0.81, H * 0.18, 0.56, 903);
      return;
    }

    // Distant misty mountains for other presets
    for (let layer = 0; layer < 3; layer++) {
      const yBase = H * (0.58 + layer * 0.11);
      ctx.fillStyle = `rgba(38, 36, 32, ${0.14 + layer * 0.12})`;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += W / 18) {
        const n = Math.sin(x * 0.0045 + layer * 2.4) * H * 0.06 + Math.cos(x * 0.009 - layer) * H * 0.03;
        ctx.lineTo(x, yBase + n);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    if (preset === 'bloodMoon') {
      const mx = W * 0.54;
      const my = H * 0.33;
      const mr = Math.min(W, H) * 0.24;
      drawInkWashBlob(ctx, mx, my, mr * 1.45, 0.30, 701);
      const mg = ctx.createRadialGradient(mx - mr * 0.2, my - mr * 0.2, mr * 0.1, mx, my, mr);
      mg.addColorStop(0, '#D46B64');
      mg.addColorStop(0.6, '#A63A36');
      mg.addColorStop(1, '#7D2624');
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawSilhouetteDog(ctx, W * 0.36, H * 0.56, 2.2 * sc, false);
      drawSilhouetteDog(ctx, W * 0.55, H * 0.49, 2.4 * sc, false);
      drawSilhouetteDog(ctx, W * 0.72, H * 0.42, 2.1 * sc, false);
    } else {
      // jungleTree fallback
      const tx = W * 0.50;
      const tw = W * 0.22;
      drawInkWashBlob(ctx, W * 0.5, H * 0.18, W * 0.45, 0.34, 303);
      ctx.fillStyle = 'rgba(28, 26, 23, 0.82)';
      ctx.beginPath();
      ctx.moveTo(tx - tw * 0.75, H);
      ctx.quadraticCurveTo(tx - tw * 0.35, H * 0.55, tx - tw * 0.42, 0);
      ctx.lineTo(tx + tw * 0.42, 0);
      ctx.quadraticCurveTo(tx + tw * 0.35, H * 0.55, tx + tw * 0.85, H);
      ctx.closePath();
      ctx.fill();
      drawSumiTree(ctx, W * 0.14, H * 0.94, H * 0.42, 0.68, 404);
      drawSumiTree(ctx, W * 0.86, H * 0.94, H * 0.42, 0.68, 405);
    }
  }

  global.ISArt = {
    renderPreset,
  };
})(window);
