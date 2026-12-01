// Nevan Ink Scroll — Expressive Dry-Brush Editorial HUD, Crimson Brush Word-Pop & Hanko Seal Watermark
(function (global) {
  'use strict';

  // Procedural Organic Sumi-e Dry-Brush Stroke (ragged bristle tips + layered ink opacity)
  function drawDryBrushStroke(ctx, x, y, w, h, color, seed, revealP) {
    const C = global.ISCore;
    const rnd = C.seededRandom(seed || 701);
    const rev = revealP != null ? C.clamp(revealP, 0, 1) : 1;
    if (rev <= 0.01) return;

    ctx.save();
    // Clip left-to-right brush paint animation
    ctx.beginPath();
    ctx.rect(x - h * 0.8, y - h * 0.5, (w + h * 1.6) * rev, h * 2.0);
    ctx.clip();

    // Main core undulating brush body
    const steps = 16;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.94;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const px = x + (i / steps) * w;
      const py = y + (rnd() - 0.5) * h * 0.14;
      if (i === 0) ctx.moveTo(px - h * 0.18, py);
      else ctx.lineTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const px = x + (i / steps) * w;
      const py = y + h + (rnd() - 0.5) * h * 0.14;
      ctx.lineTo(px + (i === steps ? h * 0.18 : 0), py);
    }
    ctx.closePath();
    ctx.fill();

    // Bristle streaks tapering off left & right ends (signature dry-brush texture!)
    const streaks = 9;
    for (let s = 0; s < streaks; s++) {
      const sy = y + (s / (streaks - 1)) * (h * 0.88) + h * 0.04;
      const sh = Math.max(2, h * (0.06 + rnd() * 0.09));
      const extL = h * (0.12 + rnd() * 0.42);
      const extR = h * (0.14 + rnd() * 0.48);
      ctx.globalAlpha = 0.55 + rnd() * 0.38;
      ctx.fillRect(x - extL, sy, w + extL + extR, sh);
    }

    // Subtle organic dry-ink flecks around trailing edge
    for (let k = 0; k < 7; k++) {
      const fx = x + w + h * (0.18 + rnd() * 0.42);
      const fy = y + rnd() * h;
      const fr = Math.max(1.5, h * (0.03 + rnd() * 0.045));
      ctx.globalAlpha = 0.35 + rnd() * 0.35;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 1. Top-Left 3-Tier Editorial Dry-Brush Header (Crimson Tag + Black Brush Title + Clean Sub)
  function drawBrushHud(ctx, W, H, scene, t) {
    const C = global.ISCore;
    if (!scene) return;
    const beat = C.evaluateActiveBeat(scene, t);
    if (!beat.tag && !beat.title && !beat.sub) return;

    const isVert = H > W;
    const scale = isVert ? (W / 1080) : (H / 1080);
    const padX = Math.round(W * (isVert ? 0.056 : 0.045));
    let curY = Math.round(H * (isVert ? 0.090 : 0.072));

    const tagRev = C.easeOutCubic(C.clamp(beat.age / 0.24, 0, 1));
    const titleRev = C.easeOutCubic(C.clamp((beat.age - 0.05) / 0.30, 0, 1));
    const subAlpha = C.clamp((beat.age - 0.14) / 0.22, 0, 1);

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    // Tier 1: Crimson Vermilion Category Brush Tag (e.g. PANTANGAN / MITOS MELAYU)
    if (beat.tag) {
      const fSize = Math.round(25 * scale);
      ctx.font = `800 ${fSize}px "Montserrat", "Segoe UI", Arial, sans-serif`;
      const txt = beat.tag.toUpperCase();
      const tw = ctx.measureText(txt).width;
      const bh = Math.round(44 * scale);
      const bw = tw + Math.round(34 * scale);

      drawDryBrushStroke(ctx, padX, curY, bw, bh, '#B92725', beat.seed + 1, tagRev);

      ctx.globalAlpha = tagRev;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(txt, padX + Math.round(16 * scale), curY + bh * 0.52);
      ctx.globalAlpha = 1;
      curY += bh + Math.round(14 * scale);
    }

    // Tier 2: Charcoal-Black Sumi-e Dry-Brush Title Banner (e.g. Jangan Panjat Pohon)
    if (beat.title) {
      const fSize = Math.round(52 * scale);
      ctx.font = `900 ${fSize}px "Montserrat", "Segoe UI", "Arial Black", sans-serif`;
      const txt = beat.title;
      const tw = ctx.measureText(txt).width;
      const bh = Math.round(80 * scale);
      const bw = Math.min(W * 0.84, tw + Math.round(52 * scale));

      drawDryBrushStroke(ctx, padX - Math.round(6 * scale), curY, bw, bh, '#171614', beat.seed + 2, titleRev);

      ctx.globalAlpha = titleRev;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(txt, padX + Math.round(20 * scale), curY + bh * 0.52);
      ctx.globalAlpha = 1;
      curY += bh + Math.round(18 * scale);
    }

    // Tier 3: Subtitle Note with Crisp Dark Halo (readable on both light parchment & dark ink!)
    if (beat.sub) {
      const fSize = Math.round(29 * scale);
      ctx.font = `700 ${fSize}px "Segoe UI", "Inter", system-ui, sans-serif`;
      ctx.globalAlpha = subAlpha;
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(6, Math.round(9 * scale));
      ctx.strokeStyle = 'rgba(20, 18, 15, 0.88)';
      ctx.strokeText(beat.sub, padX + Math.round(4 * scale), curY + fSize * 0.45);
      ctx.fillStyle = '#FBF9F2';
      ctx.fillText(beat.sub, padX + Math.round(4 * scale), curY + fSize * 0.45);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  // 2. Lower-Center Word-Pop Caption with Signature Crimson Dry-Brush Emphasis Swatch!
  function normalizeWord(w) {
    return String(w || '').replace(/^\uFEFF/, '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  }

  function unpackWord(item) {
    if (!item) return { word: '', start: 0, end: 0 };
    if (Array.isArray(item)) {
      return { word: String(item[0] || '').replace(/^\uFEFF/, ''), start: +item[1] || 0, end: +item[2] || 0 };
    }
    return { word: String(item.word || '').replace(/^\uFEFF/, ''), start: +item.start || 0, end: +item.end || 0 };
  }

  function findActiveWordChunk(words, t, maxWords) {
    if (!Array.isArray(words) || !words.length) return null;
    const norm = words.map(unpackWord);
    let activeIdx = -1;
    for (let i = 0; i < norm.length; i++) {
      const w = norm[i];
      if (t >= w.start && t <= w.end + 0.14) {
        activeIdx = i;
        break;
      }
      if (t >= w.start) activeIdx = i;
    }
    if (activeIdx < 0) return null;
    const cur = norm[activeIdx];
    if (t > cur.end + 0.45) return null;

    if ((maxWords || 1) <= 1) {
      return { text: cur.word.trim(), start: cur.start, idx: activeIdx, words: [cur] };
    }
    const groupStart = Math.floor(activeIdx / maxWords) * maxWords;
    const slice = norm.slice(groupStart, groupStart + maxWords);
    return {
      text: slice.map((x) => x.word.trim()).join(' '),
      start: slice[0].start,
      idx: groupStart,
      words: slice,
    };
  }

  function drawCaption(ctx, W, H, episode, scene, words, t) {
    const C = global.ISCore;
    if (scene && scene.hideCaption) return;
    const maxW = episode.captionMaxWords != null ? episode.captionMaxWords : 1;
    const chunk = findActiveWordChunk(words, t, maxW);
    if (!chunk || !chunk.text) return;

    const hlSet = new Set(
      [].concat(episode.highlightWords || [], (scene && scene.highlightWords) || []).map(normalizeWord)
    );

    const displayWords = chunk.words
      .map((w) => w.word.trim().replace(/[.,!?;:"'()]/g, '').toUpperCase())
      .filter((s) => s.length > 0);
    if (!displayWords.length) return;

    const fullText = displayWords.join(' ');
    const isHighlight = chunk.words.some((w) => hlSet.has(normalizeWord(w.word)));

    const isVert = H > W;
    const scale = isVert ? (W / 1080) : (H / 1080);
    const fontSize = Math.round((isVert ? 86 : 72) * scale);
    const y = Math.round(H * (isVert ? 0.742 : 0.835));

    const age = Math.max(0, t - chunk.start);
    const pop = 0.90 + 0.10 * C.springPop(C.clamp(age / 0.14, 0, 1));
    const brushRev = C.easeOutCubic(C.clamp(age / 0.13, 0, 1));

    ctx.save();
    ctx.translate(W * 0.5, y);
    ctx.scale(pop, pop);
    ctx.font = `900 ${fontSize}px "Montserrat", "Segoe UI Black", "Arial Black", Impact, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';

    const tw = ctx.measureText(fullText).width;
    const maxAllowedW = W * 0.84;
    if (tw > maxAllowedW) {
      const sh = maxAllowedW / tw;
      ctx.scale(sh, sh);
    }

    // Dramatic Crimson Vermilion Dry-Brush Stroke behind emphasized words!
    if (isHighlight) {
      const padH = Math.round(36 * scale);
      const bh = Math.round(fontSize * 1.24);
      const bw = tw + padH * 2;
      drawDryBrushStroke(ctx, -bw * 0.5, -bh * 0.52, bw, bh, '#C42827', (chunk.idx + 1) * 59, brushRev);
    }

    // Thick clean ink outline + crisp white fill
    const strokeW = Math.max(8, Math.round(fontSize * (isHighlight ? 0.13 : 0.18)));
    ctx.save();
    ctx.shadowColor = isHighlight ? 'rgba(65, 10, 10, 0.55)' : 'rgba(18, 16, 14, 0.82)';
    ctx.shadowBlur = 16 * scale;
    ctx.shadowOffsetY = 6 * scale;
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = isHighlight ? '#3A0A0A' : '#141311';
    ctx.strokeText(fullText, 0, 0);
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(fullText, 0, 0);

    ctx.restore();
  }

  // 3. Bottom-Center Traditional Crimson Hanko Red Seal Stamp + Handle Watermark
  function drawHankoWatermark(ctx, W, H, episode) {
    const handle = episode.handle || '@nevanmotion';
    if (!handle) return;
    const isVert = H > W;
    const scale = isVert ? (W / 1080) : (H / 1080);
    const y = Math.round(H * (isVert ? 0.912 : 0.942));

    const fSize = Math.round(30 * scale);
    ctx.save();
    ctx.font = `700 ${fSize}px "Segoe UI", "Inter", system-ui, sans-serif`;
    const tw = ctx.measureText(handle).width;
    const sealSize = Math.round(44 * scale);
    const gap = Math.round(16 * scale);
    const totalW = sealSize + gap + tw;
    const startX = Math.round((W - totalW) * 0.5);

    // Textured crimson hanko chop square
    const sx = startX;
    const sy = Math.round(y - sealSize * 0.5);
    ctx.save();
    ctx.fillStyle = '#B82927';
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 8 * scale;
    ctx.fillRect(sx, sy, sealSize, sealSize);
    ctx.restore();

    // Subtle organic weathered border on stamp
    ctx.strokeStyle = 'rgba(255, 245, 235, 0.45)';
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.strokeRect(sx + 3 * scale, sy + 3 * scale, sealSize - 6 * scale, sealSize - 6 * scale);

    // White monogram initial inside hanko stamp
    const sealChar = (episode.sealChar || handle.replace(/^@/, '')[0] || 'N').toUpperCase();
    ctx.font = `900 ${Math.round(26 * scale)}px "Montserrat", "Arial Black", sans-serif`;
    ctx.fillStyle = '#FFF9F2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sealChar, sx + sealSize * 0.5, y + 1 * scale);

    // Creator handle next to hanko stamp
    ctx.font = `700 ${fSize}px "Segoe UI", "Inter", system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(5, Math.round(7 * scale));
    ctx.strokeStyle = 'rgba(20, 18, 15, 0.85)';
    ctx.strokeText(handle, sx + sealSize + gap, y);
    ctx.fillStyle = '#FAF8F2';
    ctx.fillText(handle, sx + sealSize + gap, y);

    ctx.restore();
  }

  function renderUI(ctx, W, H, episode, scene, words, t) {
    drawBrushHud(ctx, W, H, scene, t);
    drawCaption(ctx, W, H, episode, scene, words, t);
    drawHankoWatermark(ctx, W, H, episode);
  }

  global.ISUI = {
    drawDryBrushStroke,
    renderUI,
  };
})(window);
