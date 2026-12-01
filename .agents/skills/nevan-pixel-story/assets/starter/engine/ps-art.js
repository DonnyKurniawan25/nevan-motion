// Nevan Pixel Story — Offline 16-Bit Cozy Lo-Fi Anime Pixel-Art Scene Library (v1.1)
// Renders onto genuine low-res pixel buffer (180x320 or 320x180) and blits crisp nearest-neighbor!
(function (global) {
  'use strict';

  let buf = null;
  let bctx = null;

  function ensureBuffer(W, H) {
    const isVert = H > W;
    const bw = isVert ? 180 : 320;
    const bh = isVert ? 320 : 180;
    if (!buf || buf.width !== bw || buf.height !== bh) {
      buf = document.createElement('canvas');
      buf.width = bw;
      buf.height = bh;
      bctx = buf.getContext('2d');
      bctx.imageSmoothingEnabled = false;
    }
    return { buf, bctx, bw, bh };
  }

  function pxRect(c, x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function pxCircle(c, cx, cy, r, col) {
    c.fillStyle = col;
    const ri = Math.round(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          c.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
        }
      }
    }
  }

  function pxLine(c, x0, y0, x1, y1, col, sz = 1) {
    c.fillStyle = col;
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      c.fillRect(Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f), sz, sz);
    }
  }

  function pxSparkle(c, cx, cy, size, col) {
    pxRect(c, cx - size, cy, size * 2 + 1, 1, col);
    pxRect(c, cx, cy - size, 1, size * 2 + 1, col);
    if (size >= 3) {
      pxRect(c, cx - 1, cy - 1, 3, 3, '#ffffff');
    }
  }

  // Reusable Cozy Anime Pixel Protagonist (caramel-brown hair + round glasses + mint-teal hoodie)
  function drawPixelProtagonist(c, cx, cy, expr, t, scale, opts = {}) {
    const s = scale || 1;
    const bob = Math.round(Math.sin(t * 2.2) * 1);
    const shakeX = expr === 'stressed' ? Math.round(Math.sin(t * 42) * 1.4) : 0;
    const x = Math.round(cx + shakeX);
    const y = Math.round(cy + bob);
    const hoodie = opts.hoodie || '#2dd4bf';
    const hoodieDark = opts.hoodieDark || '#0d9488';
    const hair = opts.hair || '#5c3a28';
    const hairDark = opts.hairDark || '#382115';
    const hairHi = opts.hairHi || '#8c5a3c';
    const showHoodie = opts.bareShoulders !== true;

    if (showHoodie) {
      // Mint-teal hoodie torso
      pxRect(c, x - 21 * s, y + 17 * s, 42 * s, 34 * s, '#121826');
      pxRect(c, x - 19 * s, y + 19 * s, 38 * s, 30 * s, hoodie);
      pxRect(c, x - 19 * s, y + 19 * s, 11 * s, 30 * s, hoodieDark);
      // Hoodie collar + cream drawstrings
      pxRect(c, x - 12 * s, y + 17 * s, 24 * s, 5 * s, hoodieDark);
      pxRect(c, x - 6 * s, y + 21 * s, 2 * s, 14 * s, '#f0fdfa');
      pxRect(c, x + 4 * s, y + 21 * s, 2 * s, 14 * s, '#f0fdfa');
    } else {
      // Warm shoulders under shower steam
      pxRect(c, x - 19 * s, y + 18 * s, 38 * s, 24 * s, '#121826');
      pxRect(c, x - 17 * s, y + 20 * s, 34 * s, 22 * s, '#f2cbb6');
      pxRect(c, x - 17 * s, y + 20 * s, 9 * s, 22 * s, '#dba78e');
    }

    // Neck
    pxRect(c, x - 5 * s, y + 12 * s, 10 * s, 9 * s, '#dba78e');

    // Back messy caramel-brown hair
    pxRect(c, x - 21 * s, y - 19 * s, 42 * s, 32 * s, '#181018');
    pxRect(c, x - 19 * s, y - 17 * s, 38 * s, 28 * s, hairDark);
    pxRect(c, x - 17 * s, y - 17 * s, 34 * s, 24 * s, hair);

    // Face
    pxRect(c, x - 14 * s, y - 10 * s, 28 * s, 24 * s, '#f6d4c0');
    pxRect(c, x - 14 * s, y + 8 * s, 28 * s, 6 * s, '#e4b49c');
    if (expr === 'stressed' || expr === 'tired') {
      pxRect(c, x - 14 * s, y - 10 * s, 28 * s, 9 * s, '#9da7c4');
    }

    // Textured bangs + top cowlick
    pxRect(c, x - 16 * s, y - 17 * s, 32 * s, 9 * s, hair);
    pxRect(c, x - 4 * s, y - 21 * s, 5 * s, 4 * s, hair); // cute ahoge tuft
    pxRect(c, x - 13 * s, y - 9 * s, 5 * s, 5 * s, hairDark);
    pxRect(c, x - 3 * s, y - 9 * s, 6 * s, 5 * s, hair);
    pxRect(c, x + 8 * s, y - 9 * s, 6 * s, 5 * s, hairDark);
    // Warm hair highlights
    pxRect(c, x - 10 * s, y - 14 * s, 6 * s, 2 * s, hairHi);
    pxRect(c, x + 3 * s, y - 14 * s, 7 * s, 2 * s, hairHi);

    // Eyes by expression
    if (expr === 'eureka' || expr === 'shocked') {
      pxRect(c, x - 10 * s, y - 2 * s, 7 * s, 8 * s, '#ffffff');
      pxRect(c, x + 3 * s, y - 2 * s, 7 * s, 8 * s, '#ffffff');
      pxRect(c, x - 8 * s, y, 4 * s, 5 * s, '#181425');
      pxRect(c, x + 5 * s, y, 4 * s, 5 * s, '#181425');
      pxRect(c, x - 7 * s, y, 2 * s, 2 * s, '#fde047');
      pxRect(c, x + 6 * s, y, 2 * s, 2 * s, '#fde047');
      pxRect(c, x - 11 * s, y + 6 * s, 3 * s, 2 * s, '#f4978e');
      pxRect(c, x + 8 * s, y + 6 * s, 3 * s, 2 * s, '#f4978e');
      // Bright open happy "Aha!" smile
      pxRect(c, x - 4 * s, y + 8 * s, 8 * s, 4 * s, '#9f3f3f');
      pxRect(c, x - 3 * s, y + 8 * s, 6 * s, 1 * s, '#ffffff');
    } else if (expr === 'stressed') {
      pxRect(c, x - 10 * s, y + 1 * s, 6 * s, 2 * s, '#181425');
      pxRect(c, x - 6 * s, y + 3 * s, 4 * s, 2 * s, '#181425');
      pxRect(c, x + 4 * s, y + 1 * s, 6 * s, 2 * s, '#181425');
      pxRect(c, x + 2 * s, y + 3 * s, 4 * s, 2 * s, '#181425');
      pxRect(c, x - 5 * s, y + 8 * s, 10 * s, 4 * s, '#181425');
      pxRect(c, x - 4 * s, y + 9 * s, 8 * s, 2 * s, '#ffffff');
    } else if (expr === 'tired') {
      pxRect(c, x - 10 * s, y + 1 * s, 7 * s, 4 * s, '#181425');
      pxRect(c, x + 3 * s, y + 1 * s, 7 * s, 4 * s, '#181425');
      pxRect(c, x - 9 * s, y + 3 * s, 2 * s, 2 * s, '#ffffff');
      pxRect(c, x + 4 * s, y + 3 * s, 2 * s, 2 * s, '#ffffff');
      // Dark eye bags
      pxRect(c, x - 10 * s, y + 6 * s, 6 * s, 1 * s, '#9c7d87');
      pxRect(c, x + 4 * s, y + 6 * s, 6 * s, 1 * s, '#9c7d87');
      pxRect(c, x - 3 * s, y + 9 * s, 6 * s, 2 * s, '#6c4242');
    } else if (expr === 'relaxed') {
      // Closed peaceful ^ ^ eyes under warm shower
      pxRect(c, x - 10 * s, y + 2 * s, 7 * s, 2 * s, '#261a24');
      pxRect(c, x + 3 * s, y + 2 * s, 7 * s, 2 * s, '#261a24');
      pxRect(c, x - 11 * s, y + 6 * s, 3 * s, 2 * s, '#f29b91');
      pxRect(c, x + 8 * s, y + 6 * s, 3 * s, 2 * s, '#f29b91');
      pxRect(c, x - 3 * s, y + 9 * s, 6 * s, 1 * s, '#824640');
    } else {
      // Bright cozy happy anime eyes
      const blink = (t % 3.6) > 3.48;
      if (blink) {
        pxRect(c, x - 10 * s, y + 2 * s, 7 * s, 2 * s, '#181425');
        pxRect(c, x + 3 * s, y + 2 * s, 7 * s, 2 * s, '#181425');
      } else {
        pxRect(c, x - 10 * s, y - 1 * s, 7 * s, 6 * s, '#181425');
        pxRect(c, x + 3 * s, y - 1 * s, 7 * s, 6 * s, '#181425');
        pxRect(c, x - 9 * s, y, 2 * s, 2 * s, '#ffffff');
        pxRect(c, x + 4 * s, y, 2 * s, 2 * s, '#ffffff');
      }
      pxRect(c, x - 11 * s, y + 6 * s, 3 * s, 2 * s, '#f29b91');
      pxRect(c, x + 8 * s, y + 6 * s, 3 * s, 2 * s, '#f29b91');
      pxRect(c, x - 3 * s, y + 9 * s, 6 * s, 2 * s, '#8a4842');
    }

    // Optional stylish round glasses (signature look!)
    if (opts.glasses !== false) {
      const gCol = '#27272a';
      // Left rim
      pxRect(c, x - 12 * s, y - 3 * s, 10 * s, 1 * s, gCol);
      pxRect(c, x - 12 * s, y + 6 * s, 10 * s, 1 * s, gCol);
      pxRect(c, x - 12 * s, y - 3 * s, 1 * s, 10 * s, gCol);
      pxRect(c, x - 3 * s, y - 3 * s, 1 * s, 10 * s, gCol);
      // Right rim
      pxRect(c, x + 2 * s, y - 3 * s, 10 * s, 1 * s, gCol);
      pxRect(c, x + 2 * s, y + 6 * s, 10 * s, 1 * s, gCol);
      pxRect(c, x + 2 * s, y - 3 * s, 1 * s, 10 * s, gCol);
      pxRect(c, x + 11 * s, y - 3 * s, 1 * s, 10 * s, gCol);
      // Bridge
      pxRect(c, x - 2 * s, y + 1 * s, 4 * s, 1 * s, gCol);
    }

    if (opts.showPhone) {
      pxRect(c, x - 7 * s, y + 32 * s, 14 * s, 20 * s, '#111827');
      pxRect(c, x - 5 * s, y + 34 * s, 10 * s, 15 * s, '#67e8f9');
      pxRect(c, x - 3 * s, y + 36 * s, 6 * s, 10 * s, '#cffafe');
    }
  }

  function renderPreset(ctx, W, H, preset, t, expr) {
    const { buf: b, bctx: c, bw, bh } = ensureBuffer(W, H);

    // Base twilight indigo backdrop
    pxRect(c, 0, 0, bw, bh, '#161729');

    if (preset === 'stuckLaptopDesk') {
      // Cozy late-night room: dark indigo wall + city window + fairy lights + laptop + mug!
      pxRect(c, 0, 0, bw, bh * 0.66, '#1b1d33');
      // Subtle vertical wallpaper stripes
      for (let wx = 0; wx < bw; wx += 12) {
        pxRect(c, wx, 0, 2, bh * 0.66, '#21233d');
      }
      // Large window with starry midnight skyline
      const winX = 14, winY = Math.round(bh * 0.14), winW = bw - 28, winH = Math.round(bh * 0.34);
      pxRect(c, winX - 3, winY - 3, winW + 6, winH + 6, '#362d45');
      pxRect(c, winX, winY, winW, winH, '#0d1526');
      // Twinkling pixel stars + crescent moon
      [[28, 12], [58, 22], [95, 10], [130, 18], [142, 32]].forEach(([sx, sy], idx) => {
        const on = Math.sin(t * 3 + idx * 1.9) > -0.3;
        pxRect(c, winX + (sx % (winW - 8)), winY + sy, 2, 2, on ? '#fef9c3' : '#64748b');
      });
      pxCircle(c, winX + winW - 22, winY + 18, 6, '#fef08a');
      pxCircle(c, winX + winW - 19, winY + 16, 5, '#0d1526');
      // Distant dark city towers with lit warm windows
      for (let i = 0; i < 11; i++) {
        const bx = winX + 4 + i * 13;
        const bh2 = 18 + ((i * 19 + 7) % 36);
        pxRect(c, bx, winY + winH - bh2, 11, bh2, '#172038');
        for (let wy = winY + winH - bh2 + 4; wy < winY + winH - 4; wy += 7) {
          if ((i + wy) % 3 !== 0) pxRect(c, bx + 3, wy, 2, 3, '#fbbf24');
          if ((i + wy) % 2 === 0) pxRect(c, bx + 7, wy, 2, 3, '#fde047');
        }
      }
      // Window frame crossbars
      pxRect(c, winX + Math.floor(winW / 2), winY, 3, winH, '#362d45');

      // Warm golden fairy lights draped over window top!
      for (let i = 0; i < 9; i++) {
        const fx = winX + 8 + i * Math.floor((winW - 16) / 8);
        const fy = winY + 5 + Math.round(Math.sin((i / 8) * Math.PI) * 8);
        const glow = (Math.floor(t * 2.5 + i) % 2 === 0) ? '#fef08a' : '#f59e0b';
        pxRect(c, fx - 1, fy - 1, 3, 3, glow);
      }

      // Cozy wooden shelf + green pixel potted plant right
      pxRect(c, bw - 48, Math.round(bh * 0.52), 40, 4, '#5c4033');
      pxRect(c, bw - 34, Math.round(bh * 0.48), 12, 5, '#c2410c');
      pxRect(c, bw - 37, Math.round(bh * 0.43), 18, 6, '#22c55e');
      pxRect(c, bw - 33, Math.round(bh * 0.40), 10, 4, '#4ade80');

      // Protagonist sitting stuck at desk!
      drawPixelProtagonist(c, bw * 0.50, bh * 0.53, expr || 'tired', t, 1.08, { glasses: true });

      // Warm wooden desk foreground
      const dy = Math.round(bh * 0.68);
      pxRect(c, 0, dy, bw, bh - dy, '#3d2b35');
      pxRect(c, 0, dy, bw, 4, '#634857');

      // Open glowing pixel laptop in front of protagonist!
      const lx = Math.round(bw * 0.50);
      pxRect(c, lx - 28, dy - 16, 56, 30, '#0f172a');
      pxRect(c, lx - 25, dy - 13, 50, 24, '#e0f2fe');
      // Blinking empty document cursor on laptop screen!
      pxRect(c, lx - 21, dy - 9, 26, 2, '#94a3b8');
      if (Math.floor(t * 2.4) % 2 === 0) {
        pxRect(c, lx - 21, dy - 4, 2, 7, '#0284c7');
      }
      pxRect(c, lx - 34, dy + 14, 68, 5, '#475569'); // laptop base

      // Steaming coffee mug on left + crumpled paper balls on right
      pxRect(c, 22, dy + 2, 13, 14, '#f8fafc');
      pxRect(c, 35, dy + 5, 4, 7, '#cbd5e1');
      pxRect(c, 24, dy + 4, 9, 3, '#78350f');
      // Animated rising coffee steam
      const stY = Math.round((t * 8) % 10);
      pxRect(c, 26, dy - 4 - stY, 2, 4, 'rgba(226,232,240,0.65)');
      pxRect(c, 30, dy - 8 - ((stY + 5) % 10), 2, 4, 'rgba(226,232,240,0.55)');
      // Crumpled paper balls
      pxCircle(c, bw - 26, dy + 12, 4, '#e2e8f0');
      pxCircle(c, bw - 16, dy + 15, 3, '#cbd5e1');

    } else if (preset === 'cozyShowerIdea') {
      // Steamy cozy tiled bathroom + animated pixel shower droplets + giant glowing lightbulb!
      pxRect(c, 0, 0, bw, bh, '#17303d');
      // Crisp 16-bit bathroom tile grid
      for (let ty = 0; ty < bh; ty += 14) {
        pxRect(c, 0, ty, bw, 1, '#224554');
      }
      for (let tx = 0; tx < bw; tx += 14) {
        pxRect(c, tx, 0, 1, bh, '#224554');
      }
      // Tile highlights
      for (let i = 0; i < 16; i++) {
        pxRect(c, ((i * 29) % 12) * 14 + 2, ((i * 17) % 18) * 14 + 2, 4, 2, '#2d5c6e');
      }

      // Warm glowing frosted wall lamp on right
      pxCircle(c, bw - 28, Math.round(bh * 0.28), 16, 'rgba(254, 240, 138, 0.25)');
      pxCircle(c, bw - 28, Math.round(bh * 0.28), 8, '#fef08a');
      pxRect(c, bw - 31, Math.round(bh * 0.28) + 8, 6, 4, '#475569');

      // Chrome pixel showerhead pipe on upper-left!
      pxRect(c, 0, Math.round(bh * 0.24), 34, 4, '#94a3b8');
      pxRect(c, 30, Math.round(bh * 0.24), 4, 12, '#cbd5e1');
      pxRect(c, 22, Math.round(bh * 0.24) + 11, 20, 6, '#e2e8f0');
      pxRect(c, 24, Math.round(bh * 0.24) + 17, 16, 2, '#64748b');

      // Animated streaming cyan-white shower droplets diagonally toward protagonist!
      for (let i = 0; i < 28; i++) {
        const prog = ((t * 1.9 + i * 0.13) % 1.0);
        const lane = (i % 5) - 2;
        const dx = 32 + lane * 4 + prog * 54;
        const dy = Math.round(bh * 0.24) + 20 + prog * 155;
        pxRect(c, dx, dy, 2, 5, i % 2 === 0 ? '#7dd3fc' : '#e0f2fe');
      }

      // Cozy protagonist relaxing / getting Eureka idea under warm shower!
      const isIdea = expr === 'eureka';
      drawPixelProtagonist(c, bw * 0.56, bh * 0.58, isIdea ? 'eureka' : 'relaxed', t, 1.12, {
        bareShoulders: true,
        glasses: false,
      });

      // Giant glowing 16-bit golden pixel lightbulb popping right above head when Eureka!
      if (isIdea) {
        const bx = Math.round(bw * 0.56);
        const by = Math.round(bh * 0.37 + Math.sin(t * 5) * 2);
        // Radiant warm pixel aura
        pxCircle(c, bx, by, 22, 'rgba(250, 204, 21, 0.25)');
        pxCircle(c, bx, by, 15, 'rgba(254, 240, 138, 0.45)');
        // Pixel bulb outline + golden glass
        pxCircle(c, bx, by, 11, '#18181b');
        pxCircle(c, bx, by, 9, '#facc15');
        pxCircle(c, bx - 2, by - 2, 5, '#fef08a');
        pxRect(c, bx - 4, by - 4, 3, 3, '#ffffff');
        // Screw base
        pxRect(c, bx - 5, by + 10, 10, 6, '#18181b');
        pxRect(c, bx - 4, by + 11, 8, 2, '#94a3b8');
        pxRect(c, bx - 3, by + 14, 6, 2, '#cbd5e1');
        // Animated radial pixel light rays + sparkles!
        const rOff = Math.round(Math.sin(t * 9) * 2);
        pxRect(c, bx - 1, by - 21 - rOff, 3, 6, '#fde047');
        pxRect(c, bx - 22 - rOff, by - 1, 6, 3, '#fde047');
        pxRect(c, bx + 16 + rOff, by - 1, 6, 3, '#fde047');
        pxSparkle(c, bx - 18, by - 16, 3, '#fef9c3');
        pxSparkle(c, bx + 19, by - 14, 3, '#fef9c3');
      }

      // Bathtub / tiled foreground ledge + cute pixel rubber duck!
      const ledgeY = Math.round(bh * 0.72);
      pxRect(c, 0, ledgeY, bw, bh - ledgeY, '#1e3a4c');
      pxRect(c, 0, ledgeY, bw, 4, '#38bdf8');
      // Cute yellow rubber duck on left ledge
      pxRect(c, 18, ledgeY - 9, 14, 9, '#facc15');
      pxRect(c, 26, ledgeY - 15, 8, 8, '#fde047');
      pxRect(c, 34, ledgeY - 12, 4, 2, '#f97316'); // beak
      pxRect(c, 31, ledgeY - 13, 2, 2, '#0f172a'); // eye

      // Drifting translucent pixel steam clouds at bottom
      for (let i = 0; i < 7; i++) {
        const sx = ((i * 34 + t * 10) % (bw + 40)) - 20;
        const sy = ledgeY - 6 + Math.round(Math.sin(t * 2 + i) * 5);
        pxCircle(c, sx, sy, 14 + (i % 3) * 4, 'rgba(224, 242, 254, 0.22)');
      }

    } else if (preset === 'pixelBrainDmn') {
      // Atmospheric dark-indigo neuroscience mind space + glowing 16-bit pixel brain & neural sparks!
      pxRect(c, 0, 0, bw, bh, '#0f1224');
      // Subtle sci-fi blueprint pixel grid
      for (let gy = 0; gy < bh; gy += 16) pxRect(c, 0, gy, bw, 1, '#171d38');
      for (let gx = 0; gx < bw; gx += 16) pxRect(c, gx, 0, 1, bh, '#171d38');

      const cx = Math.round(bw * 0.50);
      const cy = Math.round(bh * 0.49 + Math.sin(t * 2.2) * 2);

      // Soft cosmic radial glow behind brain
      pxCircle(c, cx, cy, 62, 'rgba(56, 189, 248, 0.10)');
      pxCircle(c, cx, cy, 46, 'rgba(168, 85, 247, 0.16)');

      // Detailed 16-bit pixel brain silhouette (left & right hemispheres + cerebellum)
      const lobes = [
        [-22, -16, 20], [22, -16, 20], [-28, 4, 18], [28, 4, 18],
        [-12, -22, 18], [12, -22, 18], [-12, 14, 16], [12, 14, 16], [0, -8, 22],
      ];
      // Dark outline pass
      lobes.forEach(([ox, oy, r]) => pxCircle(c, cx + ox, cy + oy, r + 3, '#0b0e1c'));
      // Base coral-violet brain pass
      lobes.forEach(([ox, oy, r]) => pxCircle(c, cx + ox, cy + oy, r, '#c084fc'));
      // Inner brighter pink-coral shading
      lobes.forEach(([ox, oy, r]) => pxCircle(c, cx + ox - 2, cy + oy - 2, Math.max(4, r - 5), '#f472b6'));
      // Brain folds (pixel sulci lines)
      pxRect(c, cx - 1, cy - 36, 3, 62, '#6b21a8');
      pxLine(c, cx - 28, cy - 12, cx - 10, cy - 6, '#7e22ce', 2);
      pxLine(c, cx + 10, cy - 14, cx + 30, cy - 8, '#7e22ce', 2);
      pxLine(c, cx - 26, cy + 8, cx - 8, cy + 14, '#7e22ce', 2);
      pxLine(c, cx + 8, cy + 10, cx + 26, cy + 4, '#7e22ce', 2);

      // 7 Default Mode Network (DMN) Memory Nodes + Animated Flowing Synaptic Pulses!
      const nodes = [
        [cx - 28, cy - 18], [cx + 26, cy - 20], [cx - 34, cy + 6],
        [cx + 32, cy + 8], [cx - 12, cy + 18], [cx + 14, cy + 18], [cx, cy - 6],
      ];
      const edges = [
        [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [0, 1], [2, 4], [3, 5], [0, 2], [1, 3],
      ];
      // Draw glowing cyan neural links
      edges.forEach(([a, bIdx], idx) => {
        const [x0, y0] = nodes[a];
        const [x1, y1] = nodes[bIdx];
        pxLine(c, x0, y0, x1, y1, '#38bdf8', 1);
        // Animated bright yellow synaptic spark traveling along the edge!
        const p = (t * 0.95 + idx * 0.27) % 1.0;
        const sx = Math.round(x0 + (x1 - x0) * p);
        const sy = Math.round(y0 + (y1 - y0) * p);
        pxRect(c, sx - 1, sy - 1, 3, 3, '#fef08a');
      });
      // Pulsing glowing node hubs
      nodes.forEach(([nx, ny], idx) => {
        const pulse = Math.sin(t * 5 + idx * 1.3) > 0;
        pxCircle(c, nx, ny, pulse ? 4 : 3, '#22d3ee');
        pxRect(c, nx - 1, ny - 1, 2, 2, '#ffffff');
      });

      // Floating pixel sparkles around brain
      pxSparkle(c, cx - 48, cy - 36 + Math.round(Math.sin(t * 3) * 3), 3, '#fde047');
      pxSparkle(c, cx + 48, cy - 30 + Math.round(Math.cos(t * 3.2) * 3), 3, '#67e8f9');
      pxSparkle(c, cx - 44, cy + 32, 2, '#f472b6');
      pxSparkle(c, cx + 44, cy + 28, 2, '#fde047');

      // Dual Retro CRT Brainwave Oscilloscope Monitor at bottom
      const my = Math.round(bh * 0.72);
      pxRect(c, 16, my, bw - 32, 34, '#090d1a');
      pxRect(c, 18, my + 2, bw - 36, 30, '#12263a');
      for (let wx = 0; wx < bw - 44; wx += 2) {
        const wy1 = Math.round(14 + Math.sin(wx * 0.16 + t * 4.5) * 6 + Math.cos(wx * 0.08 - t * 2) * 3);
        const wy2 = Math.round(16 + Math.cos(wx * 0.12 + t * 3.1) * 5);
        pxRect(c, 22 + wx, my + wy1, 2, 2, '#34d399');
        pxRect(c, 22 + wx, my + wy2, 2, 2, '#fbbf24');
      }

    } else if (preset === 'eurekaDesk') {
      // Fresh warm sunrise study — relaxed smiling protagonist sipping tea, hands off keyboard!
      pxRect(c, 0, 0, bw, bh * 0.66, '#272038');
      // Big sunrise window with warm peach-gold-lavender sky!
      const winX = 14, winY = Math.round(bh * 0.14), winW = bw - 28, winH = Math.round(bh * 0.36);
      pxRect(c, winX - 3, winY - 3, winW + 6, winH + 6, '#4a3748');
      pxRect(c, winX, winY, winW, Math.round(winH * 0.35), '#6366f1');
      pxRect(c, winX, winY + Math.round(winH * 0.35), winW, Math.round(winH * 0.33), '#f472b6');
      pxRect(c, winX, winY + Math.round(winH * 0.68), winW, winH - Math.round(winH * 0.68), '#fdba74');
      // Rising glowing pixel sun + fluffy clouds
      pxCircle(c, winX + Math.round(winW * 0.72), winY + winH - 18, 13, '#fef08a');
      pxRect(c, winX + 16, winY + 22, 26, 6, '#fff7ed');
      pxRect(c, winX + 20, winY + 18, 16, 4, '#fff7ed');
      pxRect(c, winX + Math.floor(winW / 2), winY, 3, winH, '#4a3748');

      // Warm potted green plant glowing in morning sun
      pxRect(c, 16, Math.round(bh * 0.61), 16, 10, '#c2410c');
      pxRect(c, 12, Math.round(bh * 0.54), 24, 8, '#22c55e');
      pxRect(c, 16, Math.round(bh * 0.50), 14, 5, '#4ade80');

      // Peaceful smiling mint-teal hoodie protagonist!
      drawPixelProtagonist(c, bw * 0.50, bh * 0.53, expr || 'calm', t, 1.10, { glasses: true });

      // Floating warm sparkles showing fresh clarity
      pxSparkle(c, Math.round(bw * 0.24), Math.round(bh * 0.42 + Math.sin(t * 3) * 3), 3, '#fef08a');
      pxSparkle(c, Math.round(bw * 0.78), Math.round(bh * 0.40 + Math.cos(t * 3.4) * 3), 3, '#67e8f9');

      // Warm sunrise wood desk foreground + closed resting laptop + steaming tea mug
      const dy = Math.round(bh * 0.68);
      pxRect(c, 0, dy, bw, bh - dy, '#4a3238');
      pxRect(c, 0, dy, bw, 4, '#7c5358');
      // Resting closed silver laptop on right
      pxRect(c, bw - 68, dy + 6, 48, 6, '#cbd5e1');
      pxRect(c, bw - 66, dy + 12, 44, 3, '#64748b');
      // Warm tea mug front-center with peaceful animated steam
      const mx = Math.round(bw * 0.50);
      pxRect(c, mx - 8, dy + 1, 16, 15, '#fef3c7');
      pxRect(c, mx + 8, dy + 4, 4, 8, '#fde68a');
      pxRect(c, mx - 6, dy + 3, 12, 3, '#d97706');
      const st = Math.round((t * 7) % 10);
      pxRect(c, mx - 3, dy - 5 - st, 2, 4, 'rgba(255,255,255,0.70)');
      pxRect(c, mx + 2, dy - 8 - ((st + 5) % 10), 2, 4, 'rgba(255,255,255,0.60)');

    } else if (preset === 'labExperiment') {
      pxRect(c, 0, 0, bw, bh * 0.65, '#1d1c30');
      pxRect(c, 0, bh * 0.65, bw, bh * 0.35, '#2b2538');
      for (let i = 0; i < 3; i++) {
        const mx = 12 + i * 56;
        const my = Math.round(bh * 0.30);
        pxRect(c, mx, my, 46, 32, '#10101a');
        pxRect(c, mx + 3, my + 3, 40, 24, '#133142');
        for (let wx = 0; wx < 36; wx += 2) {
          const wy = Math.round(13 + Math.sin(wx * 0.4 + t * 5 + i) * 6);
          pxRect(c, mx + 5 + wx, my + wy, 2, 2, '#5eead4');
        }
      }
      drawPixelProtagonist(c, bw * 0.52, bh * 0.56, expr || 'stressed', t, 1.0, { showPhone: true });
    } else if (preset === 'deskLateNight') {
      renderPreset(ctx, W, H, 'stuckLaptopDesk', t, expr);
      return;
    } else {
      pxRect(c, 0, 0, bw, bh * 0.58, '#1e1b30');
      pxRect(c, 8, Math.round(bh * 0.18), 44, 68, '#11182c');
      pxRect(c, 10, Math.round(bh * 0.20), 40, 64, '#1b2744');
      pxCircle(c, 24, Math.round(bh * 0.25), 4, '#fef08a');
      pxRect(c, 18, Math.round(bh * 0.45), bw - 36, 36, '#3e2d3b');
      pxRect(c, 0, Math.round(bh * 0.64), bw, Math.round(bh * 0.36), '#352a4d');
      drawPixelProtagonist(c, bw * 0.5, bh * 0.52, expr || 'calm', t, 1.1, { showPhone: true });
    }

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(b, 0, 0, W, H);
    ctx.restore();
  }

  global.PSArt = {
    renderPreset,
  };
})(window);
