// Nevan Pixel Story — Retro Pixel Telemetry HUD, Chat Notification Card & Punchy Word-Pop Captions
(function (global) {
  'use strict';

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  // 1. Top-Left Crisp Retro Pixel Telemetry Header (LAST SEEN / 23:47 / 1 pesan baru)
  function drawPixelHud(ctx, W, H, scene, t, dimFactor) {
    const C = global.PSCore;
    const F = global.PSFont;
    if (!scene || !F) return;

    const beat = C.evaluateActiveBeat(scene, t);
    const isVert = H > W;
    const scale = isVert ? (W / 1080) : (H / 1080);
    const padX = Math.round(W * (isVert ? 0.056 : 0.042));
    const padY = Math.round(H * (isVert ? 0.092 : 0.072));

    const entryAlpha = C.clamp(beat.age / 0.16, 0, 1);
    const dimAlpha = 1 - dimFactor * 0.55;

    ctx.save();
    ctx.globalAlpha = entryAlpha * dimAlpha;

    let curY = padY;
    const pxSmall = Math.max(3, Math.round(4.4 * scale));
    const pxBig = Math.max(6, Math.round(10.5 * scale));
    const pxSub = Math.max(3, Math.round(4.0 * scale));

    // Line 1: Eyebrow (small crisp white pixel text)
    if (beat.eyebrow) {
      F.drawPixelText(ctx, beat.eyebrow.toUpperCase(), padX, curY, {
        px: pxSmall,
        tracking: 1,
        color: '#E2E8F0',
        shadow: true,
      });
      curY += Math.round(pxSmall * 7 + 14 * scale);
    }

    // Line 2: Large chunky white pixel headline OR animated typing dots
    if (beat.typingDots) {
      const dotSize = Math.round(pxBig * 1.55);
      const dotGap = Math.round(dotSize * 1.65);
      const activeCount = (Math.floor(t * 2.4) % 3) + 1;
      for (let i = 0; i < 3; i++) {
        const dx = padX + i * dotGap;
        const dy = curY + Math.round(pxBig * 2.2);
        const lit = i < activeCount;
        ctx.fillStyle = lit ? 'rgba(0,0,0,0.85)' : 'rgba(0,0,0,0.3)';
        ctx.fillRect(dx + 4, dy + 4, dotSize, dotSize);
        ctx.fillStyle = lit ? '#FFFFFF' : 'rgba(255,255,255,0.22)';
        ctx.fillRect(dx, dy, dotSize, dotSize);
      }
      curY += Math.round(pxBig * 5.8 + 14 * scale);
    } else if (beat.headline) {
      F.drawPixelText(ctx, String(beat.headline), padX, curY, {
        px: pxBig,
        tracking: 1.35,
        color: '#FFFFFF',
        bold: true,
        shadow: true,
      });
      curY += Math.round(pxBig * 7 + 18 * scale);
    }

    // Line 3: Subtext in warm retro pixel yellow
    if (beat.sub) {
      F.drawPixelText(ctx, String(beat.sub), padX, curY, {
        px: pxSub,
        tracking: 1,
        color: '#FACC15',
        shadow: true,
      });
    }

    ctx.restore();
  }

  // 2. Modern iOS / WhatsApp Floating Chat Notification Banner ("Dia — P")
  function drawNotificationCard(ctx, W, H, scene, t, dimFactor) {
    const C = global.PSCore;
    if (!scene || !scene.notification) return;

    const notif = scene.notification;
    const localT = Math.max(0, t - (scene.start || 0));
    const at = notif.at != null ? notif.at : 0.15;
    if (localT < at) return;

    const age = localT - at;
    const enter = C.easeOutBack(C.clamp(age / 0.34, 0, 1));
    const isVert = H > W;
    const scale = isVert ? (W / 1080) : (H / 1080);

    const cardW = isVert ? Math.round(W * 0.87) : Math.round(W * 0.40);
    const cardH = Math.round(160 * scale);
    const cardX = isVert ? Math.round((W - cardW) * 0.5) : Math.round(W - cardW - W * 0.045);
    const targetY = isVert ? Math.round(H * 0.196) : Math.round(H * 0.075);
    const cardY = Math.round(C.lerp(targetY - 60 * scale, targetY, enter));

    ctx.save();
    ctx.globalAlpha = C.clamp(age / 0.18, 0, 1) * (1 - dimFactor * 0.62);

    // Card background + elevation shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 30 * scale;
    ctx.shadowOffsetY = 12 * scale;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 34 * scale);
    ctx.fillStyle = notif.theme === 'dark' ? 'rgba(28, 30, 42, 0.94)' : 'rgba(244, 245, 248, 0.96)';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // App Icon (vibrant green rounded square with white speech bubble)
    const iconSize = Math.round(98 * scale);
    const iconX = cardX + Math.round(30 * scale);
    const iconY = cardY + Math.round((cardH - iconSize) * 0.5);
    roundRectPath(ctx, iconX, iconY, iconSize, iconSize, 24 * scale);
    const iconGrad = ctx.createLinearGradient(iconX, iconY, iconX, iconY + iconSize);
    iconGrad.addColorStop(0, notif.iconColorTop || '#4ADE80');
    iconGrad.addColorStop(1, notif.iconColorBot || '#16A34A');
    ctx.fillStyle = iconGrad;
    ctx.fill();

    // Crisp white chat bubble inside green app icon
    const bcx = iconX + iconSize * 0.5;
    const bcy = iconY + iconSize * 0.47;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(bcx, bcy, iconSize * 0.30, iconSize * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bcx - iconSize * 0.22, bcy + iconSize * 0.14);
    ctx.lineTo(bcx - iconSize * 0.30, bcy + iconSize * 0.31);
    ctx.lineTo(bcx - iconSize * 0.05, bcy + iconSize * 0.22);
    ctx.closePath();
    ctx.fill();

    // Text content
    const textX = iconX + iconSize + Math.round(28 * scale);
    const dark = notif.theme === 'dark';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    // Sender Name
    ctx.font = `700 ${Math.round(35 * scale)}px "Segoe UI", "Inter", system-ui, sans-serif`;
    ctx.fillStyle = dark ? '#F8FAFC' : '#111827';
    ctx.fillText(notif.sender || 'Dia', textX, cardY + Math.round(34 * scale));

    // Message Preview
    ctx.font = `800 ${Math.round(40 * scale)}px "Segoe UI", "Inter", system-ui, sans-serif`;
    ctx.fillStyle = dark ? '#E2E8F0' : '#0F172A';
    ctx.fillText(notif.message || 'P', textX, cardY + Math.round(82 * scale));

    // Timestamp (right aligned)
    ctx.textAlign = 'right';
    ctx.font = `500 ${Math.round(27 * scale)}px "Segoe UI", "Inter", system-ui, sans-serif`;
    ctx.fillStyle = dark ? '#94A3B8' : '#6B7280';
    ctx.fillText(notif.time || 'sekarang', cardX + cardW - Math.round(32 * scale), cardY + Math.round(38 * scale));

    ctx.restore();
  }

  // 3. Punchy Word-By-Word Lower-Center Caption (Bold ALL-CAPS white + highlight yellow)
  function normalizeWord(w) {
    return String(w || '').replace(/^\uFEFF/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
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
    // Hide subtitle if far past last word or long silence gap (> 0.45s)
    if (t > cur.end + 0.45) return null;

    if ((maxWords || 1) <= 1) {
      return { text: cur.word.trim(), start: cur.start, words: [cur] };
    }
    const groupStart = Math.floor(activeIdx / maxWords) * maxWords;
    const slice = norm.slice(groupStart, groupStart + maxWords);
    return {
      text: slice.map((x) => x.word.trim()).join(' '),
      start: slice[0].start,
      words: slice,
    };
  }

  function drawCaption(ctx, W, H, episode, scene, words, t, dimFactor) {
    const C = global.PSCore;
    if (scene && scene.hideCaption) return;
    const maxW = episode.captionMaxWords != null ? episode.captionMaxWords : 1;
    const chunk = findActiveWordChunk(words, t, maxW);
    if (!chunk || !chunk.text) return;

    const isVert = H > W;
    const scale = isVert ? (W / 1080) : (H / 1080);
    const fontSize = Math.round((isVert ? 86 : 72) * scale);
    const y = Math.round(H * (isVert ? 0.748 : 0.835));

    const hlSet = new Set(
      [].concat(episode.highlightWords || [], (scene && scene.highlightWords) || []).map(normalizeWord)
    );

    const cleanWords = chunk.words.map((w) => {
      const display = w.word.trim().replace(/[.,!?;:"'()]/g, '').toUpperCase();
      return { display, isHL: hlSet.has(normalizeWord(w.word)) };
    }).filter((x) => x.display.length > 0);
    if (!cleanWords.length) return;

    // Snappy word pop scale
    const age = Math.max(0, t - chunk.start);
    const pop = 0.90 + 0.10 * C.springPop(C.clamp(age / 0.15, 0, 1));

    ctx.save();
    ctx.globalAlpha = 1 - dimFactor * 0.75;
    ctx.translate(W * 0.5, y);
    ctx.scale(pop, pop);
    ctx.font = `900 ${fontSize}px "Montserrat", "Segoe UI Black", "Arial Black", Impact, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    const spaceW = ctx.measureText(' ').width * 0.95;
    const widths = cleanWords.map((item) => ctx.measureText(item.display).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, cleanWords.length - 1);

    // Clamp if single word is very wide
    const maxAllowedW = W * 0.88;
    if (totalW > maxAllowedW) {
      const shrink = maxAllowedW / totalW;
      ctx.scale(shrink, shrink);
    }

    let curX = -totalW * 0.5;
    const strokeW = Math.max(8, Math.round(fontSize * 0.19));

    cleanWords.forEach((item, idx) => {
      // Deep drop shadow
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 18 * scale;
      ctx.shadowOffsetY = 7 * scale;
      ctx.lineWidth = strokeW;
      ctx.strokeStyle = '#0B0A14';
      ctx.strokeText(item.display, curX, 0);
      ctx.restore();

      // Solid crisp fill (Vibrant Yellow for punch words, Pure White otherwise)
      ctx.fillStyle = item.isHL ? '#FDE047' : '#FFFFFF';
      ctx.fillText(item.display, curX, 0);

      curX += widths[idx] + spaceW;
    });

    ctx.restore();
  }

  // 4. Minimal Bottom-Center Creator Watermark (@nevanmotion)
  function drawWatermark(ctx, W, H, episode, dimFactor) {
    const handle = episode.handle || '@nevanmotion';
    if (!handle) return;
    const isVert = H > W;
    const scale = isVert ? (W / 1080) : (H / 1080);

    ctx.save();
    ctx.globalAlpha = 0.58 * (1 - dimFactor * 0.5);
    ctx.font = `500 ${Math.round(30 * scale)}px "Segoe UI", "Inter", system-ui, sans-serif`;
    ctx.fillStyle = '#E2E8F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 8 * scale;
    ctx.fillText(handle, W * 0.5, Math.round(H * (isVert ? 0.915 : 0.945)));
    ctx.restore();
  }

  function renderUI(ctx, W, H, episode, scene, words, t, dimFactor) {
    drawPixelHud(ctx, W, H, scene, t, dimFactor);
    drawNotificationCard(ctx, W, H, scene, t, dimFactor);
    drawCaption(ctx, W, H, episode, scene, words, t, dimFactor);
    drawWatermark(ctx, W, H, episode, dimFactor);
  }

  global.PSUI = {
    renderUI,
  };
})(window);
