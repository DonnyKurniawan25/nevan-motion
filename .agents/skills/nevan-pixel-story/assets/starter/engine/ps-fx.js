// Nevan Pixel Story — 2.5D Pixel Art Stage, Ken Burns, Phone Glow, Loading Spinner & Emotion FX
(function (global) {
  'use strict';

  const imgCache = new Map();

  function loadImage(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache.has(src)) return Promise.resolve(imgCache.get(src));
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { imgCache.set(src, img); resolve(img); };
      img.onerror = () => { console.warn('[PSFx] Failed to load:', src); resolve(null); };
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
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    ctx.restore();
  }

  function drawSceneVisual(ctx, W, H, scene, t, dimFactor) {
    const C = global.PSCore;
    const dur = Math.max(0.01, (scene.end || 1) - (scene.start || 0));
    const localT = Math.max(0, t - (scene.start || 0));
    const p = C.clamp(localT / dur, 0, 1);

    // Optional zoomed beat punch-in (e.g., frames[i].zoom)
    const activeFrame = C.evaluateActiveFrame(scene, t);
    const z0 = scene.zoomFrom != null ? scene.zoomFrom : 1.0;
    const z1 = scene.zoomTo != null ? scene.zoomTo : 1.06;
    const zoomCurve = scene.zoomEase === 'out' ? C.easeOutCubic(p) : p;
    let zoom = C.lerp(z0, z1, zoomCurve);
    if (activeFrame.frameMeta && activeFrame.frameMeta.zoomMul) {
      zoom *= activeFrame.frameMeta.zoomMul;
    }

    const panX = C.lerp(scene.panFromX || 0, scene.panToX || 0, p);
    const panY = C.lerp(scene.panFromY || 0, scene.panToY || 0, p);
    const focusX = (activeFrame.frameMeta && activeFrame.frameMeta.focusX != null) ? activeFrame.frameMeta.focusX : (scene.focusX != null ? scene.focusX : 0.5);
    const focusY = (activeFrame.frameMeta && activeFrame.frameMeta.focusY != null) ? activeFrame.frameMeta.focusY : (scene.focusY != null ? scene.focusY : 0.5);

    // Subtle micro stress shake on camera if enabled
    let shakeX = 0, shakeY = 0;
    if (scene.stressShake) {
      const sAt = scene.stressShake.at || 0;
      if (localT >= sAt) {
        const amp = (scene.stressShake.amp || 2.5) * (W / 1080);
        shakeX = Math.round(Math.sin(t * 58) * amp);
        shakeY = Math.round(Math.cos(t * 47) * amp * 0.6);
      }
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    const img = activeFrame.image ? imgCache.get(activeFrame.image) : null;
    if (img) {
      if (activeFrame.prevImage && activeFrame.blend < 1) {
        const prevImg = imgCache.get(activeFrame.prevImage);
        if (prevImg) drawCoverImage(ctx, prevImg, W, H, zoom, panX, panY, focusX, focusY);
        ctx.save();
        ctx.globalAlpha = activeFrame.blend;
        drawCoverImage(ctx, img, W, H, zoom, panX, panY, focusX, focusY);
        ctx.restore();
      } else {
        drawCoverImage(ctx, img, W, H, zoom, panX, panY, focusX, focusY);
      }
    } else if (global.PSArt) {
      // Offline 16-bit procedural pixel-art fallback
      ctx.save();
      ctx.translate(W * 0.5 + panX * W, H * 0.5 + panY * H);
      ctx.scale(zoom, zoom);
      ctx.translate(-W * 0.5, -H * 0.5);
      global.PSArt.renderPreset(ctx, W, H, scene.preset || 'bedroomPhone', t, activeFrame.expression || 'calm');
      ctx.restore();
    }

    // --- Live Animated Pixel Atmospheric Overlays ---
    const liveGlow = 1 - dimFactor;

    // 1. Phone Screen Cyan Glow (dims smoothly when screenOffAt triggers!)
    if (scene.phoneGlow && liveGlow > 0.02) {
      const g = scene.phoneGlow;
      const gx = (g.x != null ? g.x : 0.5) * W;
      const gy = (g.y != null ? g.y : 0.58) * H;
      const pulse = 0.88 + 0.12 * Math.sin(t * 3.8);
      const rad = (g.r || 0.24) * Math.min(W, H) * pulse;
      const col = g.color || '120, 235, 255';
      const alpha = (g.alpha != null ? g.alpha : 0.34) * liveGlow * pulse;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const grad = ctx.createRadialGradient(gx, gy, rad * 0.08, gx, gy, rad);
      grad.addColorStop(0, `rgba(${col}, ${alpha})`);
      grad.addColorStop(0.5, `rgba(${col}, ${alpha * 0.42})`);
      grad.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 2. Pulsing Ceiling Lamps / Lab Bulbs
    if (Array.isArray(scene.lamps)) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      scene.lamps.forEach((lp, i) => {
        const lx = lp.x * W;
        const ly = lp.y * H;
        const flicker = 0.85 + 0.15 * Math.sin(t * (lp.speed || 4.2) + i * 2.1);
        const r = (lp.r || 0.16) * Math.min(W, H) * flicker;
        const a = (lp.alpha != null ? lp.alpha : 0.42) * flicker * liveGlow;
        const col = lp.color || '255, 195, 110';
        const grd = ctx.createRadialGradient(lx, ly, r * 0.06, lx, ly, r);
        grd.addColorStop(0, `rgba(${col}, ${a})`);
        grd.addColorStop(0.5, `rgba(${col}, ${a * 0.35})`);
        grd.addColorStop(1, `rgba(${col}, 0)`);
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
      });
      ctx.restore();
    }

    // 3. Pixel Spinning Loading Ring above stressed character's head
    if (scene.pixelLoader) {
      const pl = scene.pixelLoader;
      const triggerAt = pl.at != null ? pl.at : 0;
      if (localT >= triggerAt) {
        const cx = (pl.x != null ? pl.x : 0.70) * W;
        const cy = (pl.y != null ? pl.y : 0.38) * H;
        const r = (pl.r || 28) * (W / 1080);
        const px = Math.max(4, Math.round(8 * (W / 1080)));
        const segs = 8;
        const activeSeg = Math.floor(t * 9) % segs;
        ctx.save();
        for (let i = 0; i < segs; i++) {
          const ang = (i / segs) * Math.PI * 2 - Math.PI / 2;
          const dist = (activeSeg - i + segs) % segs;
          const alpha = Math.max(0.18, 1 - dist * 0.13);
          const sx = Math.round(cx + Math.cos(ang) * r - px * 0.5);
          const sy = Math.round(cy + Math.sin(ang) * r - px * 0.5);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * liveGlow})`;
          ctx.fillRect(sx, sy, px, px);
        }
        ctx.restore();
      }
    }

    // 4. Chunky Pixel Sweat Drop beside character temple
    if (scene.sweatDrop) {
      const sd = scene.sweatDrop;
      const at = sd.at != null ? sd.at : 0.4;
      if (localT >= at) {
        const slide = ((localT - at) * 0.7) % 1;
        const px = Math.max(4, Math.round((sd.px || 8) * (W / 1080)));
        const sx = Math.round((sd.x != null ? sd.x : 0.36) * W);
        const sy = Math.round((sd.y != null ? sd.y : 0.48) * H + slide * px * 3);
        const drop = [
          '00100',
          '01210',
          '12321',
          '13321',
          '12221',
          '01110',
        ];
        const pal = { '1': '#181425', '2': '#67e8f9', '3': '#ecfeff' };
        ctx.save();
        for (let r = 0; r < drop.length; r++) {
          for (let c = 0; c < drop[r].length; c++) {
            const ch = drop[r][c];
            if (ch !== '0') {
              ctx.fillStyle = pal[ch];
              ctx.fillRect(sx + c * px, sy + r * px, px, px);
            }
          }
        }
        ctx.restore();
      }
    }

    // 5. Animated Stress Tremble Lines & Sweat Sparks around anxious character
    if (scene.stressLines) {
      const sl = scene.stressLines;
      const at = sl.at != null ? sl.at : 0;
      if (localT >= at) {
        const cx = (sl.x != null ? sl.x : 0.72) * W;
        const cy = (sl.y != null ? sl.y : 0.54) * H;
        const rx = (sl.rx || 0.14) * W;
        const ry = (sl.ry || 0.08) * H;
        const px = Math.max(4, Math.round(6 * (W / 1080)));
        const jitter = Math.floor(t * 14) % 2 === 0 ? 0 : px;
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * liveGlow})`;
        // Left & right vertical zig-zag tremble marks
        for (const side of [-1, 1]) {
          const bx = Math.round(cx + side * rx + side * jitter);
          for (let k = -2; k <= 2; k++) {
            const by = Math.round(cy + k * px * 3);
            ctx.fillRect(bx + ((k % 2) * px * side), by, px, px * 2);
          }
        }
        ctx.restore();
      }
    }

    // 6. Floating Pixel Typing Speech Bubble ("• • •")
    if (scene.typingBubble) {
      const tb = scene.typingBubble;
      const at = tb.at != null ? tb.at : 0.15;
      const endAt = tb.endAt != null ? tb.endAt : dur + 1;
      if (localT >= at && localT <= endAt) {
        const age = localT - at;
        const pop = C.springPop(C.clamp(age / 0.35, 0, 1));
        const bob = Math.sin(t * 3.5) * 6 * (H / 1920);
        const bx = (tb.x != null ? tb.x : 0.44) * W;
        const by = (tb.y != null ? tb.y : 0.56) * H + bob;
        const px = Math.max(5, Math.round((tb.px || 9) * (W / 1080) * pop));
        const bw = px * 15;
        const bh = px * 8;
        const left = Math.round(bx - bw * 0.5);
        const top = Math.round(by - bh * 0.5);

        ctx.save();
        // Soft cyan outer glow
        ctx.shadowColor = 'rgba(120, 240, 255, 0.65)';
        ctx.shadowBlur = px * 2.5;
        // Dark pixel outline
        ctx.fillStyle = '#141122';
        ctx.fillRect(left + px, top - px, bw - px * 2, bh + px * 2);
        ctx.fillRect(left - px, top + px, bw + px * 2, bh - px * 2);
        ctx.fillRect(left, top, bw, bh);
        // White pixel interior
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(left + px, top, bw - px * 2, bh);
        ctx.fillRect(left, top + px, bw, bh - px * 2);
        // Little pixel tail pointing down-left/right
        const tx = left + px * 3;
        const ty = top + bh;
        ctx.fillStyle = '#141122';
        ctx.fillRect(tx - px, ty, px * 4, px * 2);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(tx, ty, px * 2, px);

        // 3 animated bouncing teal pixel dots
        for (let d = 0; d < 3; d++) {
          const bounce = Math.max(0, Math.sin(t * 7.5 - d * 1.1));
          const dy = Math.round(-bounce * px * 1.1);
          const dx = left + px * (3 + d * 4);
          ctx.fillStyle = bounce > 0.4 ? '#14b8a6' : '#5eead4';
          ctx.fillRect(dx, top + px * 3 + dy, px * 2, px * 2);
        }
        ctx.restore();
      }
    }

    // 7. Brief 8-Bit Electric Spark Zap
    if (scene.sparkZap) {
      const sz = scene.sparkZap;
      const at = sz.at != null ? sz.at : 0.8;
      const durZ = sz.dur || 0.45;
      if (localT >= at && localT <= at + durZ) {
        const zp = (localT - at) / durZ;
        const flash = Math.sin(zp * Math.PI * 5) > 0;
        if (flash) {
          const cx = (sz.x != null ? sz.x : 0.5) * W;
          const cy = (sz.y != null ? sz.y : 0.5) * H;
          const px = Math.max(4, Math.round(7 * (W / 1080)));
          ctx.save();
          ctx.fillStyle = '#FEF08A';
          const pts = [[-4,-6],[-2,-3],[-5,0],[0,2],[-2,6],[3,1],[0,-1],[4,-5]];
          pts.forEach(([ox, oy]) => {
            ctx.fillRect(Math.round(cx + ox * px), Math.round(cy + oy * px), px * 2, px * 2);
          });
          ctx.restore();
        }
      }
    }

    // 8. Ambient Cozy Floating Dust Motes / Micro Pixel Sparkles
    if (scene.motes !== false) {
      const count = scene.moteCount || 18;
      const rnd = C.seededRandom((scene.seed || 77) + 19);
      const px = Math.max(3, Math.round(5 * (W / 1080)));
      ctx.save();
      for (let i = 0; i < count; i++) {
        const bx = rnd() * W;
        const by = rnd() * H;
        const spd = 8 + rnd() * 14;
        const phase = rnd() * Math.PI * 2;
        const x = (bx + Math.sin(t * 0.6 + phase) * 28 + W) % W;
        const y = (by - t * spd + H * 10) % H;
        const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.8 + phase));
        ctx.fillStyle = `rgba(186, 230, 253, ${tw * 0.35 * liveGlow})`;
        ctx.fillRect(Math.round(x), Math.round(y), px, px);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function renderStage(ctx, W, H, episode, t) {
    const C = global.PSCore;
    const state = C.evaluateSceneTransition(episode, t);
    const cur = state.current;
    if (!cur) return { scene: null, dimFactor: 0 };

    // Calculate dramatic screen-off / dim-out factor at end of scene (e.g., phone turns dark)
    let dimFactor = 0;
    if (cur.screenOffAt != null) {
      const localT = Math.max(0, t - cur.start);
      const offDur = cur.screenOffDur != null ? cur.screenOffDur : 0.65;
      dimFactor = C.smoothstep(cur.screenOffAt, cur.screenOffAt + offDur, localT);
    }

    ctx.fillStyle = '#0d0c16';
    ctx.fillRect(0, 0, W, H);

    if (state.prev && state.transP < 1) {
      const p = state.transP;
      if (state.transType === 'crossfade') {
        drawSceneVisual(ctx, W, H, state.prev, t, 0);
        ctx.save();
        ctx.globalAlpha = C.easeInOutCubic(p);
        drawSceneVisual(ctx, W, H, cur, t, dimFactor);
        ctx.restore();
      } else if (state.transType === 'pixelWipe') {
        drawSceneVisual(ctx, W, H, state.prev, t, 0);
        const block = Math.max(18, Math.round(W / 24));
        const wipeY = Math.round(C.easeInOutCubic(p) * (H + block * 2));
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, wipeY);
        ctx.clip();
        drawSceneVisual(ctx, W, H, cur, t, dimFactor);
        ctx.restore();
      } else if (state.transType === 'flashDim') {
        if (p < 0.5) {
          drawSceneVisual(ctx, W, H, state.prev, t, 0);
          ctx.fillStyle = `rgba(10, 9, 18, ${(p * 2).toFixed(3)})`;
          ctx.fillRect(0, 0, W, H);
        } else {
          drawSceneVisual(ctx, W, H, cur, t, dimFactor);
          ctx.fillStyle = `rgba(10, 9, 18, ${((1 - p) * 2).toFixed(3)})`;
          ctx.fillRect(0, 0, W, H);
        }
      } else {
        drawSceneVisual(ctx, W, H, cur, t, dimFactor);
      }
    } else {
      drawSceneVisual(ctx, W, H, cur, t, dimFactor);
    }

    // Room dim-out when phone turns off (matching reference t=16.3s)
    if (dimFactor > 0.005) {
      ctx.fillStyle = `rgba(8, 7, 16, ${(dimFactor * 0.62).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle cinematic top & bottom readability gradient (keeps HUD & captions ultra legible!)
    const topGrad = ctx.createLinearGradient(0, 0, 0, H * 0.22);
    topGrad.addColorStop(0, 'rgba(10, 9, 18, 0.78)');
    topGrad.addColorStop(0.65, 'rgba(10, 9, 18, 0.25)');
    topGrad.addColorStop(1, 'rgba(10, 9, 18, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, H * 0.22);

    const botGrad = ctx.createLinearGradient(0, H * 0.70, 0, H);
    botGrad.addColorStop(0, 'rgba(10, 9, 18, 0)');
    botGrad.addColorStop(0.55, 'rgba(10, 9, 18, 0.35)');
    botGrad.addColorStop(1, 'rgba(10, 9, 18, 0.78)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, H * 0.70, W, H * 0.30);

    // Subtle retro micro-scanlines (ultra light, never muddy)
    const scanA = episode.scanlineOpacity != null ? episode.scanlineOpacity : 0.04;
    if (scanA > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(0, 0, 0, ${scanA})`;
      const step = Math.max(4, Math.round(H / 320));
      for (let y = 0; y < H; y += step * 2) {
        ctx.fillRect(0, y, W, step);
      }
      ctx.restore();
    }

    return { scene: cur, dimFactor };
  }

  global.PSFx = {
    preloadAssets,
    renderStage,
  };
})(window);
