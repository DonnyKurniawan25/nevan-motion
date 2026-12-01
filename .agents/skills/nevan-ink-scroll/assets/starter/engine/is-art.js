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

  function drawBambooStalk(ctx, x, yBot, h, lean, sc, alpha = 0.85) {
    ctx.save();
    ctx.strokeStyle = `rgba(22, 21, 18, ${alpha})`;
    ctx.fillStyle = `rgba(22, 21, 18, ${alpha})`;
    ctx.lineCap = 'round';
    const segs = 6;
    let cx = x, cy = yBot;
    for (let i = 0; i < segs; i++) {
      const f0 = i / segs;
      const f1 = (i + 1) / segs;
      const nx = x + lean * Math.pow(f1, 1.35);
      const ny = yBot - h * f1;
      ctx.lineWidth = Math.max(2.2, (11 - i * 1.2) * sc);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
      // Bamboo node ring
      ctx.lineWidth = Math.max(2.5, 4 * sc);
      ctx.beginPath(); ctx.moveTo(nx - 7 * sc, ny); ctx.lineTo(nx + 7 * sc, ny); ctx.stroke();
      // Sharp bamboo leaves at upper nodes
      if (i >= 2) {
        for (let k = -1; k <= 1; k += 2) {
          const ang = (k > 0 ? 0.35 : Math.PI - 0.35) + (i % 2) * 0.18 * k;
          for (let l = 0; l < 3; l++) {
            const la = ang + (l - 1) * 0.24;
            const len = (44 + l * 10) * sc;
            ctx.save();
            ctx.translate(nx, ny);
            ctx.rotate(la);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(len * 0.45, -6 * sc, len, 0);
            ctx.quadraticCurveTo(len * 0.45, 6 * sc, 0, 0);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      cx = nx; cy = ny;
    }
    ctx.restore();
  }

  function drawCrimsonEnso(ctx, cx, cy, r, sc) {
    ctx.save();
    for (let pass = 0; pass < 4; pass++) {
      ctx.strokeStyle = pass === 0 ? 'rgba(168, 40, 34, 0.84)' : `rgba(188, 52, 42, ${0.42 - pass * 0.08})`;
      ctx.lineWidth = (28 - pass * 5) * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx + (pass - 1.5) * 3 * sc, cy + (pass - 1.5) * 2 * sc, r + (pass - 1.5) * 4 * sc, -Math.PI * 0.72, Math.PI * 1.05);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWavyKeris(ctx, cx, cy, bladeH, sc) {
    ctx.save();
    ctx.translate(cx, cy);

    // Subtle vermilion glowing aura behind blade
    const aura = ctx.createRadialGradient(0, -bladeH * 0.1, 14 * sc, 0, -bladeH * 0.1, bladeH * 0.48);
    aura.addColorStop(0, 'rgba(196, 48, 42, 0.28)');
    aura.addColorStop(0.55, 'rgba(168, 38, 34, 0.08)');
    aura.addColorStop(1, 'rgba(168, 38, 34, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, -bladeH * 0.1, bladeH * 0.48, 0, Math.PI * 2); ctx.fill();

    // 7-Luk Serpentine Keris Blade (top point at y = -bladeH*0.58, base at y = +bladeH*0.20)
    const topY = -bladeH * 0.58;
    const baseY = bladeH * 0.18;
    const span = baseY - topY;
    const steps = 64;
    const leftPts = [];
    const rightPts = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps; // 0 = tip, 1 = base
      const y = topY + span * f;
      const amp = (28 * sc) * Math.sin(f * Math.PI) * (0.45 + 0.55 * f);
      const wave = Math.sin(f * Math.PI * 7.0) * amp;
      const halfW = (2.5 + Math.pow(f, 1.35) * 34) * sc;
      leftPts.push([wave - halfW, y]);
      rightPts.push([wave + halfW, y]);
    }
    // Fill charcoal steel body
    const bGrad = ctx.createLinearGradient(-40 * sc, topY, 45 * sc, baseY);
    bGrad.addColorStop(0, '#171614');
    bGrad.addColorStop(0.5, '#3b3833');
    bGrad.addColorStop(1, '#121110');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(leftPts[0][0], leftPts[0][1]);
    leftPts.forEach(([x, y]) => ctx.lineTo(x, y));
    for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
    ctx.closePath();
    ctx.fill();

    // Traditional Pamor silver-ink center spine & damascus waves
    ctx.strokeStyle = 'rgba(236, 231, 216, 0.52)';
    ctx.lineWidth = 3.2 * sc;
    ctx.beginPath();
    for (let i = 2; i < steps - 1; i++) {
      const mx = (leftPts[i][0] + rightPts[i][0]) * 0.5;
      const my = leftPts[i][1];
      if (i === 2) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.stroke();

    // Ornate Ganja (asymmetrical cross-guard)
    ctx.fillStyle = '#141311';
    ctx.beginPath();
    ctx.moveTo(-78 * sc, baseY - 10 * sc);
    ctx.quadraticCurveTo(-24 * sc, baseY - 22 * sc, 54 * sc, baseY - 6 * sc);
    ctx.lineTo(76 * sc, baseY + 12 * sc);
    ctx.quadraticCurveTo(0, baseY + 26 * sc, -66 * sc, baseY + 10 * sc);
    ctx.closePath();
    ctx.fill();

    // Mendak (vermilion-gold collar ring)
    ctx.fillStyle = '#b4322b';
    ctx.beginPath(); ctx.roundRect(-20 * sc, baseY + 16 * sc, 40 * sc, 16 * sc, 6 * sc); ctx.fill();

    // Carved Javanese Ukiran (curved pistol-grip wooden hilt)
    ctx.fillStyle = '#1f1c19';
    ctx.beginPath();
    ctx.moveTo(-16 * sc, baseY + 30 * sc);
    ctx.lineTo(16 * sc, baseY + 30 * sc);
    ctx.quadraticCurveTo(26 * sc, baseY + 72 * sc, 12 * sc, baseY + 115 * sc);
    ctx.quadraticCurveTo(-8 * sc, baseY + 148 * sc, -36 * sc, baseY + 132 * sc);
    ctx.quadraticCurveTo(-48 * sc, baseY + 112 * sc, -24 * sc, baseY + 86 * sc);
    ctx.quadraticCurveTo(-12 * sc, baseY + 62 * sc, -16 * sc, baseY + 30 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderPreset(ctx, W, H, preset, t) {
    drawPaperGround(ctx, W, H);
    const sc = Math.min(W, H) / 1080;

    if (preset === 'empuForge') {
      // 1. Lereng Gunung Berkabut 1222 — Pendopo Tempa Empu Gandring + Bara Api Merah Vermilion!
      // Pale ink moon + misty mountain range
      const mx = W * 0.68, my = H * 0.28, mr = Math.min(W, H) * 0.14;
      drawInkWashBlob(ctx, mx, my, mr * 1.7, 0.24, 1222);
      ctx.fillStyle = '#F7F4E8';
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();

      // Layered misty volcano silhouettes (Gunung Kawi / Arjuno)
      const peaks = [
        { y: H * 0.52, peakX: W * 0.28, peakH: H * 0.24, a: 0.17 },
        { y: H * 0.60, peakX: W * 0.72, peakH: H * 0.22, a: 0.28 },
        { y: H * 0.71, peakX: W * 0.44, peakH: H * 0.14, a: 0.44 },
      ];
      peaks.forEach((pk) => {
        ctx.fillStyle = `rgba(28, 27, 23, ${pk.a})`;
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, pk.y + 40 * sc);
        ctx.quadraticCurveTo(pk.peakX * 0.55, pk.y - pk.peakH * 0.4, pk.peakX, pk.y - pk.peakH);
        ctx.quadraticCurveTo(pk.peakX + (W - pk.peakX) * 0.45, pk.y - pk.peakH * 0.35, W, pk.y + 30 * sc);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
      });

      // Rocky slope foreground hillock
      ctx.fillStyle = '#1d1b18';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.74);
      ctx.quadraticCurveTo(W * 0.48, H * 0.65, W, H * 0.76);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

      // Traditional Javanese Joglo Forge Pavilion on the hillock!
      const fx = W * 0.50, fy = H * 0.68;
      // Glowing vermilion forge fire radiating out of pavilion
      const fPulse = 0.90 + 0.10 * Math.sin(t * 7.5);
      const fireG = ctx.createRadialGradient(fx - 26 * sc, fy - 42 * sc, 12 * sc, fx - 26 * sc, fy - 42 * sc, 210 * sc * fPulse);
      fireG.addColorStop(0, 'rgba(239, 68, 48, 0.92)');
      fireG.addColorStop(0.32, 'rgba(185, 42, 34, 0.50)');
      fireG.addColorStop(0.70, 'rgba(160, 36, 30, 0.14)');
      fireG.addColorStop(1, 'rgba(160, 36, 30, 0)');
      ctx.fillStyle = fireG;
      ctx.beginPath(); ctx.arc(fx - 26 * sc, fy - 42 * sc, 210 * sc * fPulse, 0, Math.PI * 2); ctx.fill();

      // Swirling ink smoke rising from forge chimney into moonlit sky
      for (let s = 0; s < 7; s++) {
        const sy = fy - 190 * sc - s * 52 * sc;
        const sx = fx - 18 * sc + Math.sin(t * 1.4 + s * 0.9) * 34 * sc + s * 10 * sc;
        drawInkWashBlob(ctx, sx, sy, (46 + s * 11) * sc, Math.max(0.05, 0.22 - s * 0.025), 500 + s);
      }

      // Joglo Pavilion pillars & distinctive tiered peaked Javanese roof!
      ctx.fillStyle = '#151412';
      [-155, -80, 80, 155].forEach((ox) => {
        ctx.fillRect(fx + ox * sc - 7 * sc, fy - 122 * sc, 14 * sc, 134 * sc);
      });
      // Lower wide Joglo eave
      ctx.beginPath();
      ctx.moveTo(fx - 225 * sc, fy - 110 * sc);
      ctx.lineTo(fx - 108 * sc, fy - 178 * sc);
      ctx.lineTo(fx + 108 * sc, fy - 178 * sc);
      ctx.lineTo(fx + 225 * sc, fy - 110 * sc);
      ctx.closePath(); ctx.fill();
      // Upper steep Joglo crown peak
      ctx.beginPath();
      ctx.moveTo(fx - 120 * sc, fy - 172 * sc);
      ctx.lineTo(fx - 24 * sc, fy - 262 * sc);
      ctx.lineTo(fx + 24 * sc, fy - 262 * sc);
      ctx.lineTo(fx + 120 * sc, fy - 172 * sc);
      ctx.closePath(); ctx.fill();

      // Silhouetted Master Blacksmith (Empu Gandring) forging glowing crimson keris billet on anvil!
      ctx.fillStyle = '#11100e';
      // Anvil
      ctx.fillRect(fx - 46 * sc, fy - 42 * sc, 54 * sc, 20 * sc);
      ctx.fillRect(fx - 34 * sc, fy - 22 * sc, 30 * sc, 30 * sc);
      // Glowing red billet on anvil
      ctx.fillStyle = '#f87171';
      ctx.fillRect(fx - 42 * sc, fy - 48 * sc, 42 * sc, 7 * sc);
      // Master silhouette with raised hammer
      ctx.fillStyle = '#11100e';
      ctx.beginPath(); ctx.arc(fx + 44 * sc, fy - 92 * sc, 18 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(fx + 28 * sc, fy - 74 * sc, 32 * sc, 64 * sc);
      // Raised arm + forging hammer
      ctx.strokeStyle = '#11100e'; ctx.lineWidth = 10 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(fx + 32 * sc, fy - 64 * sc); ctx.lineTo(fx - 4 * sc, fy - 104 * sc); ctx.stroke();
      ctx.fillRect(fx - 26 * sc, fy - 122 * sc, 34 * sc, 16 * sc);

      // Rising vermilion forge sparks
      for (let i = 0; i < 12; i++) {
        const sp = (t * 0.8 + i * 0.19) % 1.0;
        const px = fx - 24 * sc + Math.sin(i * 3.1 + sp * 6) * 46 * sc;
        const py = fy - 48 * sc - sp * 170 * sc;
        ctx.fillStyle = i % 2 === 0 ? `rgba(220, 48, 38, ${1 - sp})` : `rgba(251, 146, 60, ${1 - sp})`;
        ctx.beginPath(); ctx.arc(px, py, (3.2 - sp * 1.8) * sc, 0, Math.PI * 2); ctx.fill();
      }

      // Expressive bamboo stalks framing both edges
      drawBambooStalk(ctx, W * 0.08, H * 0.96, H * 0.56, 65 * sc, sc, 0.84);
      drawBambooStalk(ctx, W * 0.92, H * 0.96, H * 0.62, -75 * sc, sc, 0.86);
      return;
    }

    if (preset === 'sacredKeris') {
      // 2. Keris Pusaka 7-Luk Melayang di Dalam Lingkaran Enso Merah Vermilion & Kabut Tinta!
      const cx = W * 0.50, cy = H * 0.54;
      drawInkWashBlob(ctx, cx, cy - 40 * sc, W * 0.42, 0.24, 1223);
      drawCrimsonEnso(ctx, cx, cy - 46 * sc, Math.min(W, H) * 0.30, sc);

      // Dynamic ink splatter droplets radiating outward
      const rnd = global.ISCore.seededRandom(1223);
      for (let i = 0; i < 36; i++) {
        const ang = rnd() * Math.PI * 2;
        const dist = (140 + rnd() * 280) * sc;
        const sx = cx + Math.cos(ang) * dist;
        const sy = cy - 40 * sc + Math.sin(ang) * dist * 1.25;
        ctx.fillStyle = i % 4 === 0 ? 'rgba(176, 40, 34, 0.72)' : 'rgba(26, 25, 22, 0.62)';
        ctx.beginPath(); ctx.arc(sx, sy, (2 + rnd() * 6.5) * sc, 0, Math.PI * 2); ctx.fill();
      }

      // Monumental 7-Luk Wavy Javanese Keris floating gently
      const floatY = Math.sin(t * 2.1) * 10 * sc;
      drawWavyKeris(ctx, cx, cy + floatY, H * 0.46, sc);

      // Subtle calligraphic mountain mist below
      drawInkWashBlob(ctx, W * 0.25, H * 0.86, W * 0.34, 0.22, 1224);
      drawInkWashBlob(ctx, W * 0.78, H * 0.88, W * 0.36, 0.24, 1225);
      return;
    }

    if (preset === 'sevenCrimsonPetals') {
      // 3. Sumpah Tujuh Nyawa Penguasa — Bulan Pucat, Mahkota Singasari & 7 Kelopak Merah Vermilion!
      const mx = W * 0.50, my = H * 0.36, mr = Math.min(W, H) * 0.19;
      drawInkWashBlob(ctx, mx, my, mr * 1.85, 0.34, 1227);
      ctx.fillStyle = '#F9F6EB';
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();

      // Dramatic diagonal crimson curse slash across the pale moon!
      ctx.save();
      ctx.strokeStyle = '#a82622';
      ctx.lineWidth = 14 * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx - mr * 1.15, my + mr * 0.58);
      ctx.quadraticCurveTo(mx, my - 10 * sc, mx + mr * 1.18, my - mr * 0.62);
      ctx.stroke();
      ctx.restore();

      // Ancient Javanese Royal Crown (Mahkota Singasari) atop stone altar below
      const cx = W * 0.50, ay = H * 0.62;
      // Stone altar
      ctx.fillStyle = '#1e1d1a';
      ctx.fillRect(cx - 190 * sc, ay, 380 * sc, 28 * sc);
      ctx.fillRect(cx - 150 * sc, ay + 28 * sc, 300 * sc, 95 * sc);
      // Ornate Singasari Crown silhouette
      ctx.fillStyle = '#141311';
      ctx.beginPath();
      ctx.moveTo(cx - 120 * sc, ay);
      ctx.lineTo(cx - 135 * sc, ay - 76 * sc);
      ctx.lineTo(cx - 82 * sc, ay - 46 * sc);
      ctx.lineTo(cx - 56 * sc, ay - 118 * sc);
      ctx.lineTo(cx - 24 * sc, ay - 72 * sc);
      ctx.lineTo(cx, ay - 158 * sc); // central spire
      ctx.lineTo(cx + 24 * sc, ay - 72 * sc);
      ctx.lineTo(cx + 56 * sc, ay - 118 * sc);
      ctx.lineTo(cx + 82 * sc, ay - 46 * sc);
      ctx.lineTo(cx + 135 * sc, ay - 76 * sc);
      ctx.lineTo(cx + 120 * sc, ay);
      ctx.closePath();
      ctx.fill();
      // Subtle crimson jewel accent on crown center
      ctx.fillStyle = '#b92b27';
      ctx.beginPath(); ctx.arc(cx, ay - 52 * sc, 11 * sc, 0, Math.PI * 2); ctx.fill();

      // 7 Luminous Vermilion Petals / Flame Wisps rising in an arc (exact 7 lives of the curse!)
      for (let i = 0; i < 7; i++) {
        const f = i / 6;
        const px = W * (0.18 + f * 0.64) + Math.sin(t * 1.8 + i * 1.1) * 12 * sc;
        const py = H * (0.58 - Math.sin(f * Math.PI) * 0.24) + Math.cos(t * 2.1 + i) * 9 * sc;
        const rot = -0.5 + f * 1.1 + Math.sin(t * 1.5 + i) * 0.15;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.fillStyle = '#b82924';
        ctx.beginPath();
        ctx.moveTo(0, -24 * sc);
        ctx.quadraticCurveTo(18 * sc, -4 * sc, 0, 24 * sc);
        ctx.quadraticCurveTo(-18 * sc, -4 * sc, 0, -24 * sc);
        ctx.fill();
        ctx.restore();
      }

      drawSumiTree(ctx, W * 0.08, H * 0.95, H * 0.30, 0.72, 1228);
      drawSumiTree(ctx, W * 0.92, H * 0.95, H * 0.32, 0.74, 1229);
      return;
    }

    if (preset === 'candiSingasari') {
      // 4. Candi Singasari Megah di Balik Kabut Tinta + Matahari Merah Vermilion + Bambu Kaligrafi!
      const cx = W * 0.50;
      // Bold vermilion sun disc behind temple spire
      const sy = H * 0.39, sr = Math.min(W, H) * 0.22;
      const sg = ctx.createRadialGradient(cx, sy, sr * 0.1, cx, sy, sr);
      sg.addColorStop(0, '#cf4d44');
      sg.addColorStop(0.72, '#a82a24');
      sg.addColorStop(1, '#851e1b');
      ctx.save();
      ctx.globalAlpha = 0.86;
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(cx, sy, sr, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Misty ink hills flanking temple
      for (let layer = 0; layer < 2; layer++) {
        const yB = H * (0.63 + layer * 0.08);
        ctx.fillStyle = `rgba(34, 32, 28, ${0.18 + layer * 0.14})`;
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += W / 16) {
          ctx.lineTo(x, yB + Math.sin(x * 0.006 + layer * 2) * 38 * sc);
        }
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      }

      // Majestic Tiered Javanese Stone Temple (Candi Singasari) silhouette!
      const baseY = H * 0.74;
      ctx.fillStyle = '#181714';
      // Wide stepped stone base
      ctx.fillRect(cx - 210 * sc, baseY - 38 * sc, 420 * sc, 44 * sc);
      ctx.fillRect(cx - 172 * sc, baseY - 125 * sc, 344 * sc, 92 * sc);
      // Center arched temple portal glowing faintly pale
      ctx.fillStyle = '#ddd6c4';
      ctx.beginPath();
      ctx.roundRect(cx - 34 * sc, baseY - 102 * sc, 68 * sc, 72 * sc, [24 * sc, 24 * sc, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#181714';
      // Tiered narrowing Javanese temple roofs (4 ornate cornices)
      const tiers = [
        [204, 125, 36], [164, 161, 44], [126, 205, 42], [90, 247, 42], [58, 289, 38], [32, 327, 46],
      ];
      tiers.forEach(([hw, offY, th]) => {
        ctx.beginPath();
        ctx.moveTo(cx - hw * sc, baseY - offY * sc);
        ctx.lineTo(cx - (hw - 16) * sc, baseY - (offY + th) * sc);
        ctx.lineTo(cx + (hw - 16) * sc, baseY - (offY + th) * sc);
        ctx.lineTo(cx + hw * sc, baseY - offY * sc);
        ctx.closePath();
        ctx.fill();
      });
      // Finial Ratna / Spire apex
      ctx.beginPath();
      ctx.moveTo(cx - 14 * sc, baseY - 370 * sc);
      ctx.lineTo(cx, baseY - 432 * sc);
      ctx.lineTo(cx + 14 * sc, baseY - 370 * sc);
      ctx.closePath();
      ctx.fill();

      // Tranquil horizontal Sumi-e reflection ripples below temple
      ctx.strokeStyle = 'rgba(28, 27, 23, 0.34)';
      ctx.lineWidth = 3 * sc;
      for (let r = 0; r < 12; r++) {
        const ry = baseY + 26 * sc + r * 24 * sc;
        const rw = (170 - r * 9) * sc;
        const rx = cx + Math.sin(t * 0.7 + r * 1.3) * 16 * sc;
        ctx.beginPath(); ctx.moveTo(rx - rw, ry); ctx.lineTo(rx + rw, ry); ctx.stroke();
      }

      // Calligraphic bamboo stalks framing left & right
      drawBambooStalk(ctx, W * 0.09, H * 0.97, H * 0.62, 58 * sc, sc, 0.86);
      drawBambooStalk(ctx, W * 0.91, H * 0.97, H * 0.58, -64 * sc, sc, 0.86);
      return;
    }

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
