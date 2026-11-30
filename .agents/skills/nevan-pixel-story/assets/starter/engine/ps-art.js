// Nevan Pixel Story — Offline 16-Bit Cozy Lo-Fi Anime Pixel-Art Scene Library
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

  // Reusable Cozy Anime Pixel Protagonist (black bob hair + lavender hoodie)
  function drawPixelProtagonist(c, cx, cy, expr, t, scale) {
    const s = scale || 1;
    const bob = Math.round(Math.sin(t * 2.2) * 1);
    const shakeX = expr === 'stressed' ? Math.round(Math.sin(t * 42) * 1.4) : 0;
    const x = Math.round(cx + shakeX);
    const y = Math.round(cy + bob);

    // Lavender hoodie torso
    pxRect(c, x - 20 * s, y + 18 * s, 40 * s, 32 * s, '#181425'); // outline
    pxRect(c, x - 18 * s, y + 20 * s, 36 * s, 28 * s, '#a78bfa');
    pxRect(c, x - 18 * s, y + 20 * s, 10 * s, 28 * s, '#8b6fd9'); // shadow side
    pxRect(c, x - 6 * s, y + 22 * s, 2 * s, 14 * s, '#ede9fe'); // drawstring L
    pxRect(c, x + 4 * s, y + 22 * s, 2 * s, 14 * s, '#ede9fe'); // drawstring R

    // Neck
    pxRect(c, x - 5 * s, y + 12 * s, 10 * s, 9 * s, '#d8a48f');

    // Back bob hair silhouette
    pxRect(c, x - 20 * s, y - 18 * s, 40 * s, 34 * s, '#0f0d18');
    pxRect(c, x - 18 * s, y - 16 * s, 36 * s, 30 * s, '#1c1829');

    // Face
    pxRect(c, x - 14 * s, y - 10 * s, 28 * s, 24 * s, '#f2cbb6');
    pxRect(c, x - 14 * s, y + 8 * s, 28 * s, 6 * s, '#e3b29a'); // soft jaw shade
    // Forehead gloom shadow when stressed
    if (expr === 'stressed') {
      pxRect(c, x - 14 * s, y - 10 * s, 28 * s, 10 * s, '#9687b5');
    }

    // Bangs
    pxRect(c, x - 16 * s, y - 16 * s, 32 * s, 9 * s, '#14111f');
    pxRect(c, x - 12 * s, y - 8 * s, 5 * s, 4 * s, '#14111f');
    pxRect(c, x - 2 * s, y - 8 * s, 6 * s, 5 * s, '#14111f');
    pxRect(c, x + 9 * s, y - 8 * s, 5 * s, 4 * s, '#14111f');
    // Hair highlight pixels
    pxRect(c, x - 9 * s, y - 13 * s, 5 * s, 2 * s, '#3b3556');
    pxRect(c, x + 4 * s, y - 13 * s, 6 * s, 2 * s, '#3b3556');

    // Eyes by expression
    if (expr === 'shocked') {
      // Wide shocked eyes
      pxRect(c, x - 10 * s, y - 2 * s, 7 * s, 8 * s, '#ffffff');
      pxRect(c, x + 3 * s, y - 2 * s, 7 * s, 8 * s, '#ffffff');
      pxRect(c, x - 8 * s, y, 4 * s, 5 * s, '#181425');
      pxRect(c, x + 5 * s, y, 4 * s, 5 * s, '#181425');
      pxRect(c, x - 7 * s, y, 2 * s, 2 * s, '#ffffff');
      pxRect(c, x + 6 * s, y, 2 * s, 2 * s, '#ffffff');
      // Small shocked O mouth
      pxRect(c, x - 2 * s, y + 9 * s, 4 * s, 3 * s, '#7c3f3f');
    } else if (expr === 'stressed') {
      // Tightly squeezed >< eyes
      pxRect(c, x - 10 * s, y + 1 * s, 6 * s, 2 * s, '#181425');
      pxRect(c, x - 6 * s, y + 3 * s, 4 * s, 2 * s, '#181425');
      pxRect(c, x + 4 * s, y + 1 * s, 6 * s, 2 * s, '#181425');
      pxRect(c, x + 2 * s, y + 3 * s, 4 * s, 2 * s, '#181425');
      // Gritted teeth
      pxRect(c, x - 5 * s, y + 8 * s, 10 * s, 4 * s, '#181425');
      pxRect(c, x - 4 * s, y + 9 * s, 8 * s, 2 * s, '#ffffff');
    } else if (expr === 'tired') {
      // Half-lidded deadpan eyes
      pxRect(c, x - 10 * s, y + 1 * s, 7 * s, 4 * s, '#181425');
      pxRect(c, x + 3 * s, y + 1 * s, 7 * s, 4 * s, '#181425');
      pxRect(c, x - 9 * s, y + 3 * s, 2 * s, 2 * s, '#ffffff');
      pxRect(c, x + 4 * s, y + 3 * s, 2 * s, 2 * s, '#ffffff');
      pxRect(c, x - 3 * s, y + 9 * s, 6 * s, 2 * s, '#5c3b38');
    } else {
      // Calm / normal anime pixel eyes with periodic blink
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
      // Subtle blush + small smile
      pxRect(c, x - 11 * s, y + 6 * s, 3 * s, 2 * s, '#e8958f');
      pxRect(c, x + 8 * s, y + 6 * s, 3 * s, 2 * s, '#e8958f');
      pxRect(c, x - 2 * s, y + 9 * s, 4 * s, 1 * s, '#7c4842');
    }

    // Smartphone held in front with glowing screen
    pxRect(c, x - 7 * s, y + 32 * s, 14 * s, 20 * s, '#111827');
    pxRect(c, x - 5 * s, y + 34 * s, 10 * s, 15 * s, '#67e8f9');
    pxRect(c, x - 3 * s, y + 36 * s, 6 * s, 10 * s, '#cffafe');
  }

  function renderPreset(ctx, W, H, preset, t, expr) {
    const { buf: b, bctx: c, bw, bh } = ensureBuffer(W, H);

    // Base twilight indigo backdrop
    pxRect(c, 0, 0, bw, bh, '#181626');

    if (preset === 'labExperiment') {
      // Cozy retro science lab wall + shelving + glowing CRT oscilloscopes
      pxRect(c, 0, 0, bw, bh * 0.65, '#1d1c30');
      pxRect(c, 0, bh * 0.65, bw, bh * 0.35, '#2b2538');
      // Wall CRT monitors
      for (let i = 0; i < 3; i++) {
        const mx = 12 + i * 56;
        const my = Math.round(bh * 0.30);
        pxRect(c, mx, my, 46, 32, '#10101a');
        pxRect(c, mx + 3, my + 3, 40, 24, '#133142');
        // Animated ECG wave
        for (let wx = 0; wx < 36; wx += 2) {
          const wy = Math.round(13 + Math.sin(wx * 0.4 + t * 5 + i) * 6);
          pxRect(c, mx + 5 + wx, my + wy, 2, 2, '#5eead4');
        }
      }
      // Hanging ceiling lamps (red warning lamp + cool white lamp)
      pxRect(c, Math.round(bw * 0.32), 0, 2, Math.round(bh * 0.23), '#0e0c16');
      pxCircle(c, Math.round(bw * 0.32), Math.round(bh * 0.25), 5, '#ef4444');
      pxRect(c, Math.round(bw * 0.68), 0, 2, Math.round(bh * 0.23), '#0e0c16');
      pxCircle(c, Math.round(bw * 0.68), Math.round(bh * 0.25), 5, '#e2e8f0');

      // Protagonist sitting in chair
      drawPixelProtagonist(c, bw * 0.52, bh * 0.56, expr || 'stressed', t, 1.0);
    } else if (preset === 'deskLateNight') {
      // Window with midnight skyline
      pxRect(c, 0, 0, bw, bh, '#1a1829');
      pxRect(c, 16, Math.round(bh * 0.14), bw - 32, Math.round(bh * 0.36), '#0f172a');
      // City lights
      for (let i = 0; i < 12; i++) {
        const bx = 22 + i * 12;
        const bh2 = 20 + ((i * 17) % 35);
        pxRect(c, bx, Math.round(bh * 0.50) - bh2, 10, bh2, '#1e293b');
        pxRect(c, bx + 3, Math.round(bh * 0.50) - bh2 + 5, 2, 2, '#fde047');
      }
      // Wooden desk
      pxRect(c, 0, Math.round(bh * 0.66), bw, Math.round(bh * 0.34), '#3b2d38');
      pxRect(c, 0, Math.round(bh * 0.66), bw, 3, '#5c4654');
      drawPixelProtagonist(c, bw * 0.5, bh * 0.54, expr || 'tired', t, 1.05);
    } else {
      // Default: bedroomPhone — cozy purple bedroom, window, headboard, blanket
      pxRect(c, 0, 0, bw, bh * 0.58, '#1e1b30');
      // Bedroom window left
      pxRect(c, 8, Math.round(bh * 0.18), 44, 68, '#11182c');
      pxRect(c, 10, Math.round(bh * 0.20), 40, 64, '#1b2744');
      pxCircle(c, 24, Math.round(bh * 0.25), 4, '#fef08a'); // crescent glow
      // Headboard + bed
      pxRect(c, 18, Math.round(bh * 0.45), bw - 36, 36, '#3e2d3b');
      pxRect(c, 22, Math.round(bh * 0.47), bw - 44, 30, '#4f3a4a');
      // Pillow
      pxRect(c, 34, Math.round(bh * 0.53), bw - 68, 28, '#cbd5e1');
      pxRect(c, 38, Math.round(bh * 0.55), bw - 76, 20, '#e2e8f0');
      // Blanket foreground
      pxRect(c, 0, Math.round(bh * 0.64), bw, Math.round(bh * 0.36), '#352a4d');
      pxRect(c, 0, Math.round(bh * 0.64), bw, 4, '#4c3e6b');
      drawPixelProtagonist(c, bw * 0.5, bh * 0.52, expr || 'calm', t, 1.1);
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
