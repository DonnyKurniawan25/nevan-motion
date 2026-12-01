// Nevan Ink Scroll — 2.5D Sumi-e Stage, Organic Ink-Bleed Transitions, Rice-Paper Grain & Mist FX
(function (global) {
  'use strict';

  const imgCache = new Map();
  let paperCanvas = null;
  let transBuf = null;
  let transCtx = null;

  function loadImage(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache.has(src)) return Promise.resolve(imgCache.get(src));
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { imgCache.set(src, img); resolve(img); };
      img.onerror = () => { console.warn('[ISFx] Failed to load:', src); resolve(null); };
      img.src = src;
    });
  }

  async function preloadAssets(episode) {
    const urls = new Set();
    (episode.scenes || []).forEach((sc) => {
      if (sc.image) urls.add(sc.image);
      if (Array.isArray(sc.frames)) {
        sc.frames.forEach((f) => { if (f.image) urls.add(f.image); });
      }
    });
    await Promise.all(Array.from(urls).map(loadImage));
  }

  // Build cached antique Xuan/rice-paper grain texture (lightweight, runs once)
  function getPaperGrain(W, H) {
    if (paperCanvas && paperCanvas.width === W && paperCanvas.height === H) return paperCanvas;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    const rnd = global.ISCore.seededRandom(8842);

    // Subtle tea-stained warm paper border aging
    const vg = g.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.30, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(255, 252, 244, 0)');
    vg.addColorStop(0.72, 'rgba(182, 166, 134, 0.14)');
    vg.addColorStop(1, 'rgba(115, 98, 72, 0.36)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);

    // Delicate organic rice-paper fibers & antique foxing specks
    for (let i = 0; i < 420; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const len = 8 + rnd() * 26;
      const ang = rnd() * Math.PI;
      g.strokeStyle = rnd() > 0.5 ? 'rgba(92, 82, 64, 0.065)' : 'rgba(255, 250, 235, 0.08)';
      g.lineWidth = 1 + rnd() * 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      g.stroke();
    }
    for (let i = 0; i < 65; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const r = 2 + rnd() * 10;
      g.fillStyle = `rgba(128, 108, 76, ${0.03 + rnd() * 0.05})`;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    paperCanvas = c;
    return c;
  }

  function ensureTransBuffer(W, H) {
    if (!transBuf || transBuf.width !== W || transBuf.height !== H) {
      transBuf = document.createElement('canvas');
      transBuf.width = W;
      transBuf.height = H;
      transCtx = transBuf.getContext('2d');
    }
    return { transBuf, transCtx };
  }

  function drawCoverImage(ctx, img, W, H, zoom, panX, panY, focusX, focusY) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const baseScale = Math.max(W / iw, H / ih);
    const s = baseScale * zoom;
    const dw = iw * s;
    const dh = ih * s;
    const fx = focusX != null ? focusX : 0.5;
    const fy = focusY != null ? focusY : 0.5;
    const dx = (W * 0.5) - (dw * fx) + panX * W;
    const dy = (H * 0.5) - (dh * fy) + panY * H;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawSceneVisual(ctx, W, H, scene, t) {
    const C = global.ISCore;
    const dur = Math.max(0.01, (scene.end || 1) - (scene.start || 0));
    const localT = Math.max(0, t - (scene.start || 0));
    const p = C.clamp(localT / dur, 0, 1);
    const pe = scene.ease === 'linear' ? p : C.easeInOutCubic(p);

    const z0 = scene.zoomFrom != null ? scene.zoomFrom : 1.02;
    const z1 = scene.zoomTo != null ? scene.zoomTo : 1.12;
    const zoom = C.lerp(z0, z1, pe);

    const panX = C.lerp(scene.panFromX || 0, scene.panToX || 0, pe);
    const panY = C.lerp(scene.panFromY || 0, scene.panToY || 0, pe);
    const focusX = scene.focusX != null ? scene.focusX : 0.5;
    const focusY = scene.focusY != null ? scene.focusY : 0.5;

    // Gentle organic scroll breathing sway
    const swayX = Math.sin(t * 0.55) * 4 * (W / 1080);
    const swayY = Math.cos(t * 0.42) * 3 * (H / 1920);

    ctx.save();
    ctx.translate(swayX, swayY);

    const img = scene.image ? imgCache.get(scene.image) : null;
    if (img) {
      drawCoverImage(ctx, img, W, H, zoom, panX, panY, focusX, focusY);
    } else if (global.ISArt) {
      ctx.save();
      ctx.translate(W * 0.5 + panX * W, H * 0.5 + panY * H);
      ctx.scale(zoom, zoom);
      ctx.translate(-W * 0.5, -H * 0.5);
      global.ISArt.renderPreset(ctx, W, H, scene.preset || 'jungleTree', t);
      ctx.restore();
    }

    // 1. Flowing Sumi-e Watercolor Ink Mist Wisps
    if (scene.inkMist !== false) {
      const mCount = scene.mistCount || 5;
      const mAlpha = scene.mistAlpha != null ? scene.mistAlpha : 0.20;
      const rnd = C.seededRandom((scene.seed || 41) + 9);
      ctx.save();
      for (let i = 0; i < mCount; i++) {
        const y = H * (0.28 + rnd() * 0.62);
        const speed = (16 + rnd() * 24) * (i % 2 === 0 ? 1 : -0.7);
        const r = W * (0.28 + rnd() * 0.25);
        const x = ((rnd() * W * 1.4 + t * speed) % (W + r * 2) + (W + r * 2)) % (W + r * 2) - r;
        const lightMist = i % 2 === 0;
        const grad = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
        if (lightMist) {
          grad.addColorStop(0, `rgba(236, 232, 218, ${mAlpha})`);
          grad.addColorStop(0.6, `rgba(222, 216, 198, ${mAlpha * 0.4})`);
          grad.addColorStop(1, 'rgba(222, 216, 198, 0)');
        } else {
          grad.addColorStop(0, `rgba(42, 40, 36, ${mAlpha * 0.65})`);
          grad.addColorStop(0.6, `rgba(65, 62, 56, ${mAlpha * 0.22})`);
          grad.addColorStop(1, 'rgba(65, 62, 56, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x, y, r * 1.4, r * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Drifting Sumi-e Ink Specks & Optional Falling Brush Leaves
    if (scene.inkSpecks !== false) {
      const rnd = C.seededRandom((scene.seed || 53) + 31);
      const count = scene.speckCount || 18;
      ctx.save();
      for (let i = 0; i < count; i++) {
        const bx = rnd() * W;
        const by = rnd() * H;
        const spdY = 18 + rnd() * 28;
        const spdX = -10 + rnd() * 22;
        const phase = rnd() * Math.PI * 2;
        const x = ((bx + t * spdX + Math.sin(t * 1.1 + phase) * 24) % W + W) % W;
        const y = ((by + t * spdY) % H + H) % H;
        const r = (2.2 + rnd() * 4.5) * (W / 1080);
        const isRed = scene.crimsonLeaves && i < 4;
        if (isRed || (scene.fallingLeaves && i < 6)) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(t * (0.9 + rnd()) + phase);
          ctx.fillStyle = isRed ? 'rgba(172, 36, 34, 0.72)' : 'rgba(34, 32, 28, 0.42)';
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 3.0, r * 1.1, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(34, 32, 28, ${0.14 + rnd() * 0.24})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // Organic 14-lobe ink-blot path for authentic watercolor inkBleed transition
  function traceInkBlotPath(ctx, cx, cy, rad, seed) {
    const rnd = global.ISCore.seededRandom(seed || 333);
    const lobes = 16;
    const pts = [];
    for (let i = 0; i < lobes; i++) {
      const ang = (i / lobes) * Math.PI * 2;
      const wobble = 0.78 + rnd() * 0.44;
      pts.push({
        x: cx + Math.cos(ang) * rad * wobble,
        y: cy + Math.sin(ang) * rad * wobble,
      });
    }
    ctx.beginPath();
    for (let i = 0; i < lobes; i++) {
      const p0 = pts[i];
      const p1 = pts[(i + 1) % lobes];
      const mx = (p0.x + p1.x) * 0.5;
      const my = (p0.y + p1.y) * 0.5;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
    }
    ctx.closePath();
  }

  function renderStage(ctx, W, H, episode, t) {
    const C = global.ISCore;
    const state = C.evaluateSceneTransition(episode, t);
    const cur = state.current;
    if (!cur) return { scene: null };

    ctx.fillStyle = '#E5DFCE';
    ctx.fillRect(0, 0, W, H);

    if (state.prev && state.transP < 1) {
      const p = C.easeInOutCubic(state.transP);
      if (state.transType === 'inkBleed') {
        drawSceneVisual(ctx, W, H, state.prev, t);
        const { transBuf: tb, transCtx: tc } = ensureTransBuffer(W, H);
        tc.clearRect(0, 0, W, H);
        drawSceneVisual(tc, W, H, cur, t);

        // Soft watercolor bleed ring + organic clipped reveal
        const maxR = Math.hypot(W, H) * 0.86;
        const r = p * maxR;
        const cx = W * 0.5;
        const cy = H * 0.48;

        ctx.save();
        // Wet dark sumi-e ink halo right along the expanding edge
        if (p > 0.02 && p < 0.96) {
          traceInkBlotPath(ctx, cx, cy, r * 1.045, (cur.seed || 77) + 3);
          ctx.fillStyle = `rgba(38, 36, 32, ${(0.28 * Math.sin(p * Math.PI)).toFixed(3)})`;
          ctx.fill();
        }
        traceInkBlotPath(ctx, cx, cy, r, (cur.seed || 77) + 3);
        ctx.clip();
        ctx.drawImage(tb, 0, 0);
        ctx.restore();
      } else if (state.transType === 'brushSweep') {
        drawSceneVisual(ctx, W, H, state.prev, t);
        const sweepX = C.lerp(-W * 0.2, W * 1.25, p);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sweepX, 0);
        ctx.lineTo(sweepX - W * 0.16, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        ctx.clip();
        drawSceneVisual(ctx, W, H, cur, t);
        ctx.restore();
      } else if (state.transType === 'scrollPan') {
        const dy = Math.round(p * H);
        ctx.save();
        ctx.translate(0, -dy);
        drawSceneVisual(ctx, W, H, state.prev, t);
        ctx.translate(0, H);
        drawSceneVisual(ctx, W, H, cur, t);
        ctx.restore();
      } else {
        drawSceneVisual(ctx, W, H, state.prev, t);
        ctx.save();
        ctx.globalAlpha = p;
        drawSceneVisual(ctx, W, H, cur, t);
        ctx.restore();
      }
    } else {
      drawSceneVisual(ctx, W, H, cur, t);
    }

    // Antique Xuan rice-paper texture grain overlay (unifies every frame onto warm scroll paper)
    const grainAlpha = episode.paperGrainOpacity != null ? episode.paperGrainOpacity : 0.38;
    if (grainAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = grainAlpha;
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(getPaperGrain(W, H), 0, 0);
      ctx.restore();
    }

    // Subtle delicate edge shading top & bottom for clear HUD/watermark legibility
    const topSh = ctx.createLinearGradient(0, 0, 0, H * 0.16);
    topSh.addColorStop(0, 'rgba(20, 18, 15, 0.34)');
    topSh.addColorStop(1, 'rgba(20, 18, 15, 0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(0, 0, W, H * 0.16);

    const botSh = ctx.createLinearGradient(0, H * 0.80, 0, H);
    botSh.addColorStop(0, 'rgba(20, 18, 15, 0)');
    botSh.addColorStop(1, 'rgba(20, 18, 15, 0.42)');
    ctx.fillStyle = botSh;
    ctx.fillRect(0, H * 0.80, W, H * 0.20);

    return { scene: cur };
  }

  global.ISFx = {
    preloadAssets,
    renderStage,
  };
})(window);
