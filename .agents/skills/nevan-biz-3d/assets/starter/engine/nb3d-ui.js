// Nevan Biz 3D — Financial Ledger Cards, Smartphone App Mockup, Speech Bubbles & Yellow-Pill Karaoke Captions
(function (global) {
  'use strict';

  function rrect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, rr);
  }

  // 1. Top-Right Small Brand Pill (Video 1 & clean brand badge)
  function drawBrandBadge(ctx, W, H, episode) {
    const label = episode.brandBadge || episode.handle || '@nevanmotion';
    if (!label) return;
    const isVert = H > W;
    const sc = isVert ? (W / 1080) : (H / 1080);
    ctx.save();
    ctx.font = `700 ${Math.round(24 * sc)}px "Segoe UI", "Inter", sans-serif`;
    const tw = ctx.measureText(label).width;
    const bw = tw + Math.round(64 * sc);
    const bh = Math.round(48 * sc);
    const bx = W - bw - Math.round(36 * sc);
    const by = Math.round(H * (isVert ? 0.042 : 0.048));
    rrect(ctx, bx, by, bw, bh, 14 * sc);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fill();
    // Small bright green square icon dot
    rrect(ctx, bx + Math.round(12 * sc), by + Math.round(11 * sc), Math.round(26 * sc), Math.round(26 * sc), 7 * sc);
    ctx.fillStyle = '#22c55e';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bx + Math.round(25 * sc), by + Math.round(24 * sc), Math.round(6 * sc), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + Math.round(48 * sc), by + bh * 0.52);
    ctx.restore();
  }

  // 2. Crisp Editorial Financial / Metric Ledger Card (Video 2!)
  function drawLedgerCard(ctx, W, H, scene, t) {
    const C = global.BizCore;
    const card = scene && scene.ledgerCard;
    if (!card) return;
    const localT = Math.max(0, t - (scene.start || 0));
    const at = card.at || 0;
    if (localT < at) return;

    const enter = C.easeOutBack(C.clamp((localT - at) / 0.35, 0, 1));
    const isVert = H > W;
    const sc = isVert ? (W / 1080) : (H / 1080);
    const rows = card.rows || [];
    const visRows = rows.filter((r, i) => localT >= (r.at != null ? r.at : at + i * 0.35));

    const cw = isVert ? Math.round(W * 0.86) : Math.round(W * 0.42);
    const padX = Math.round(34 * sc);
    const padTop = Math.round(28 * sc);
    const headH = Math.round(44 * sc);
    const rowH = Math.round(66 * sc);
    const footH = card.footnote ? Math.round(42 * sc) : Math.round(20 * sc);
    const ch = padTop + headH + Math.max(1, visRows.length) * rowH + footH;
    const cx = isVert ? Math.round((W - cw) * 0.5) : Math.round(W * 0.045);
    const cy = Math.round(C.lerp(H * 0.06, H * (isVert ? 0.098 : 0.085), enter));

    ctx.save();
    // Solid dark-navy cartoon bottom offset shadow
    rrect(ctx, cx, cy + Math.round(8 * sc), cw, ch, 26 * sc);
    ctx.fillStyle = '#1e293b';
    ctx.fill();

    // Crisp white card body + thick navy outline
    rrect(ctx, cx, cy, cw, ch, 26 * sc);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = Math.max(4, Math.round(5.5 * sc));
    ctx.strokeStyle = '#1e293b';
    ctx.stroke();

    // Header label
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.round(26 * sc)}px "Montserrat", "Segoe UI", sans-serif`;
    ctx.fillStyle = '#475569';
    ctx.fillText(String(card.title || 'HITUNGAN').toUpperCase(), cx + padX, cy + padTop + headH * 0.35);

    // Rows
    let ry = cy + padTop + headH;
    visRows.forEach((r, idx) => {
      const rAge = Math.max(0, localT - (r.at != null ? r.at : at + idx * 0.35));
      const rAlpha = C.clamp(rAge / 0.18, 0, 1);
      ctx.save();
      ctx.globalAlpha = rAlpha;

      if (r.isTotal) {
        // Golden highlight summary bar (OMZET / BERSIH)
        rrect(ctx, cx + Math.round(18 * sc), ry + Math.round(4 * sc), cw - Math.round(36 * sc), rowH - Math.round(8 * sc), 12 * sc);
        ctx.fillStyle = r.bg || '#fde047';
        ctx.fill();
      } else if (idx > 0) {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2 * sc;
        ctx.beginPath();
        ctx.moveTo(cx + padX, ry);
        ctx.lineTo(cx + cw - padX, ry);
        ctx.stroke();
      }

      // Row left label
      ctx.textAlign = 'left';
      ctx.font = `${r.isTotal ? 900 : 700} ${Math.round((r.isTotal ? 32 : 31) * sc)}px "Segoe UI", "Inter", sans-serif`;
      ctx.fillStyle = '#0f172a';
      ctx.fillText(r.label || '', cx + padX, ry + rowH * 0.50);

      // Row right value (red for expenses, blue/green/dark for income)
      ctx.textAlign = 'right';
      ctx.font = `900 ${Math.round((r.isTotal ? 38 : 35) * sc)}px "Montserrat", "Segoe UI", sans-serif`;
      const valCol = r.color || (String(r.value || '').trim().startsWith('-') ? '#dc2626' : '#0f172a');
      ctx.fillStyle = valCol;
      ctx.fillText(r.value || '', cx + cw - padX, ry + rowH * 0.50);

      ctx.restore();
      ry += rowH;
    });

    if (card.footnote) {
      ctx.textAlign = 'right';
      ctx.font = `500 ${Math.round(20 * sc)}px "Segoe UI", sans-serif`;
      ctx.fillStyle = '#64748b';
      ctx.fillText(card.footnote, cx + cw - padX, cy + ch - Math.round(22 * sc));
    }

    ctx.restore();
  }

  // 3. Floating Interactive Smartphone App Showcase (Video 1!)
  function drawPhoneMockup(ctx, W, H, scene, t) {
    const C = global.BizCore;
    const pm = scene && scene.phoneMockup;
    if (!pm) return;
    const localT = Math.max(0, t - (scene.start || 0));
    const at = pm.at || 0.1;
    if (localT < at) return;

    const enter = C.easeOutBack(C.clamp((localT - at) / 0.45, 0, 1));
    const isVert = H > W;
    const sc = isVert ? (W / 1080) : (H / 1080);

    const pw = isVert ? Math.round(W * 0.68) : Math.round(W * 0.28);
    const ph = Math.round(pw * 1.96);
    const px = isVert ? Math.round((W - pw) * 0.5) : Math.round(W - pw - W * 0.06);
    const targetY = isVert ? Math.round(H * 0.205) : Math.round((H - ph) * 0.5);
    const py = Math.round(C.lerp(H + 100, targetY, enter));

    ctx.save();
    // Outer phone frame + shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 45 * sc;
    ctx.shadowOffsetY = 20 * sc;
    rrect(ctx, px, py, pw, ph, 58 * sc);
    ctx.fillStyle = '#09090b';
    ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = Math.max(3, 4 * sc);
    ctx.strokeStyle = '#334155';
    ctx.stroke();

    // Inner dark screen
    const pad = Math.round(18 * sc);
    const sx = px + pad, sy = py + pad, sw = pw - pad * 2, sh = ph - pad * 2;
    rrect(ctx, sx, sy, sw, sh, 44 * sc);
    ctx.fillStyle = '#111417';
    ctx.fill();

    // Status bar + Dynamic Island
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(21 * sc)}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('09.41', sx + Math.round(34 * sc), sy + Math.round(34 * sc));
    rrect(ctx, sx + sw * 0.5 - Math.round(62 * sc), sy + Math.round(18 * sc), Math.round(124 * sc), Math.round(32 * sc), 16 * sc);
    ctx.fillStyle = '#000000';
    ctx.fill();

    const ix = sx + Math.round(34 * sc);
    const iw = sw - Math.round(68 * sc);
    let cy = sy + Math.round(92 * sc);

    if (pm.type === 'statusTimeline') {
      // Green status header + title + 5 animated green tracking dots + price card + WhatsApp button
      ctx.fillStyle = '#22c55e';
      ctx.font = `800 ${Math.round(21 * sc)}px "Montserrat", sans-serif`;
      ctx.fillText((pm.eyebrow || 'STATUS CUCIAN').toUpperCase(), ix, cy);
      cy += Math.round(42 * sc);
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.round(38 * sc)}px "Montserrat", sans-serif`;
      ctx.fillText(pm.shopName || 'Laundry Bagas', ix, cy);
      cy += Math.round(36 * sc);
      ctx.fillStyle = '#94a3b8';
      ctx.font = `500 ${Math.round(21 * sc)}px "Segoe UI", sans-serif`;
      ctx.fillText(pm.subTitle || 'Nota #0012 · Dodi', ix, cy);
      cy += Math.round(58 * sc);

      const steps = pm.steps || [
        { label: 'Diterima', time: 'Senin, 09.14' },
        { label: 'Dicuci', time: 'Senin, 13.25' },
        { label: 'Disetrika', time: 'Senin, 19.40' },
        { label: 'Siap diambil', time: 'Selasa, 08.05' },
        { label: 'Sudah diambil', time: '' },
      ];
      const stepGap = Math.round(96 * sc);
      const progCount = Math.min(steps.length, 1 + Math.floor(Math.max(0, localT - at) / 0.55));
      // Vertical connector line
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = Math.max(4, 5 * sc);
      ctx.beginPath();
      ctx.moveTo(ix + Math.round(16 * sc), cy);
      ctx.lineTo(ix + Math.round(16 * sc), cy + Math.max(0, progCount - 1) * stepGap);
      ctx.stroke();

      steps.forEach((st, i) => {
        const active = i < progCount;
        const ny = cy + i * stepGap;
        ctx.fillStyle = active ? '#22c55e' : '#334155';
        ctx.beginPath();
        ctx.arc(ix + Math.round(16 * sc), ny, Math.round(18 * sc), 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = active ? '#ffffff' : '#64748b';
        ctx.font = `800 ${Math.round(27 * sc)}px "Segoe UI", sans-serif`;
        ctx.fillText(st.label, ix + Math.round(56 * sc), ny - (st.time ? Math.round(6 * sc) : 0));
        if (st.time) {
          ctx.fillStyle = '#94a3b8';
          ctx.font = `500 ${Math.round(20 * sc)}px "Segoe UI", sans-serif`;
          ctx.fillText(st.time, ix + Math.round(56 * sc), ny + Math.round(24 * sc));
        }
      });

      // Summary box + Chat button near bottom
      const boxY = sy + sh - Math.round(310 * sc);
      rrect(ctx, ix, boxY, iw, Math.round(165 * sc), 18 * sc);
      ctx.fillStyle = '#181c20';
      ctx.fill();
      ctx.strokeStyle = '#2d333b'; ctx.lineWidth = 2 * sc; ctx.stroke();

      ctx.fillStyle = '#cbd5e1'; ctx.font = `600 ${Math.round(22 * sc)}px "Segoe UI", sans-serif`;
      ctx.fillText(pm.itemLine || 'Cuci setrika · 4 kg', ix + Math.round(22 * sc), boxY + Math.round(36 * sc));
      ctx.textAlign = 'right';
      ctx.fillText(pm.total || 'Rp28.000', ix + iw - Math.round(22 * sc), boxY + Math.round(36 * sc));

      ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.font = `900 ${Math.round(30 * sc)}px "Montserrat", sans-serif`;
      ctx.fillText('Total', ix + Math.round(22 * sc), boxY + Math.round(92 * sc));
      ctx.textAlign = 'right';
      ctx.fillText(pm.total || 'Rp28.000', ix + iw - Math.round(22 * sc), boxY + Math.round(92 * sc));

      ctx.textAlign = 'left'; ctx.fillStyle = '#94a3b8'; ctx.font = `500 ${Math.round(20 * sc)}px "Segoe UI", sans-serif`;
      ctx.fillText('Pembayaran', ix + Math.round(22 * sc), boxY + Math.round(134 * sc));
      ctx.textAlign = 'right'; ctx.fillStyle = '#f59e0b'; ctx.font = `700 ${Math.round(21 * sc)}px "Segoe UI", sans-serif`;
      ctx.fillText(pm.payStatus || 'Bayar saat ambil', ix + iw - Math.round(22 * sc), boxY + Math.round(134 * sc));

      // Green Chat CTA button
      const btnY = boxY + Math.round(190 * sc);
      rrect(ctx, ix, btnY, iw, Math.round(74 * sc), 37 * sc);
      ctx.fillStyle = '#14532d'; ctx.fill();
      ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2.5 * sc; ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = '#4ade80'; ctx.font = `800 ${Math.round(25 * sc)}px "Segoe UI", sans-serif`;
      ctx.fillText(pm.ctaText || 'Chat Laundry Bagas', ix + iw * 0.5, btnY + Math.round(38 * sc));
    } else {
      // Dashboard Order List / Rekap Harian
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.round(36 * sc)}px "Montserrat", sans-serif`;
      ctx.fillText(pm.title || 'Papan Order', ix, cy);
      cy += Math.round(44 * sc);
      rrect(ctx, ix, cy, Math.round(210 * sc), Math.round(48 * sc), 12 * sc);
      ctx.fillStyle = '#22c55e'; ctx.fill();
      ctx.fillStyle = '#052e16'; ctx.font = `800 ${Math.round(22 * sc)}px "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(pm.pill || '+ Order baru', ix + Math.round(105 * sc), cy + Math.round(25 * sc));
      cy += Math.round(78 * sc);

      const items = pm.items || [
        { code: '#0012', name: 'Dodi', badge: 'Belum bayar', badgeCol: '#f59e0b', desc: 'Cuci setrika 4 kg', price: 'Rp28.000' },
        { code: '#0011', name: 'Rina', badge: 'Lunas', badgeCol: '#22c55e', desc: 'Cuci kering lipat 3,2 kg', price: 'Rp16.000' },
        { code: '#0009', name: 'Wulan', badge: 'DP', badgeCol: '#38bdf8', desc: 'Bed cover 1 item', price: 'Rp25.000' },
        { code: '#0005', name: 'Fajar', badge: 'Siap ambil', badgeCol: '#a855f7', desc: 'Sepatu 1 item · Rak A1', price: 'Rp35.000' },
      ];
      items.forEach((it) => {
        rrect(ctx, ix, cy, iw, Math.round(145 * sc), 18 * sc);
        ctx.fillStyle = '#1b2026'; ctx.fill();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94a3b8'; ctx.font = `700 ${Math.round(20 * sc)}px "Segoe UI", sans-serif`;
        ctx.fillText(it.code, ix + Math.round(20 * sc), cy + Math.round(30 * sc));

        // Status pill
        ctx.fillStyle = it.badgeCol || '#22c55e';
        ctx.font = `800 ${Math.round(18 * sc)}px "Segoe UI", sans-serif`;
        ctx.fillText(it.badge, ix + Math.round(108 * sc), cy + Math.round(30 * sc));

        ctx.fillStyle = '#ffffff'; ctx.font = `800 ${Math.round(28 * sc)}px "Segoe UI", sans-serif`;
        ctx.fillText(it.name, ix + Math.round(20 * sc), cy + Math.round(74 * sc));
        ctx.fillStyle = '#94a3b8'; ctx.font = `500 ${Math.round(20 * sc)}px "Segoe UI", sans-serif`;
        ctx.fillText(it.desc, ix + Math.round(20 * sc), cy + Math.round(112 * sc));

        ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.font = `900 ${Math.round(27 * sc)}px "Montserrat", sans-serif`;
        ctx.fillText(it.price, ix + iw - Math.round(20 * sc), cy + Math.round(52 * sc));
        cy += Math.round(166 * sc);
      });
    }

    ctx.restore();
  }

  // 4. Floating Center Badge ("PAS!", "48 JUTA", "24 JUTA"), Feature Pill, Speech Bubbles & CTA
  function drawSceneCallouts(ctx, W, H, scene, t) {
    const C = global.BizCore;
    if (!scene) return;
    const localT = Math.max(0, t - (scene.start || 0));
    const isVert = H > W;
    const sc = isVert ? (W / 1080) : (H / 1080);

    // Floating Green Feature Pill ("↪ Status cucian")
    if (scene.featurePill) {
      const fp = scene.featurePill;
      const at = fp.at || 0.2;
      if (localT >= at) {
        const pop = C.easeOutBack(C.clamp((localT - at) / 0.35, 0, 1));
        ctx.save();
        ctx.font = `800 ${Math.round(34 * sc)}px "Montserrat", "Segoe UI", sans-serif`;
        const txt = `↪  ${fp.text}`;
        const tw = ctx.measureText(txt).width;
        const pw = tw + Math.round(64 * sc);
        const ph = Math.round(72 * sc);
        const px = W * 0.5;
        const py = Math.round(H * (fp.y != null ? fp.y : 0.16));
        ctx.translate(px, py);
        ctx.scale(pop, pop);
        rrect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 36 * sc);
        ctx.fillStyle = '#22c55e'; ctx.fill();
        ctx.fillStyle = '#052e16'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, 0, 2 * sc);
        ctx.restore();
      }
    }

    // Floating Center Math Badge ("PAS!" above balance scale, or "48 JUTA" / "24 JUTA" over revenue bar!)
    if (scene.mathBadge) {
      const mb = scene.mathBadge;
      const at = mb.at != null ? mb.at : 0.25;
      if (localT >= at) {
        const pop = C.springPop(C.clamp((localT - at) / 0.38, 0, 1));
        const txt = typeof mb.text === 'function' ? mb.text(localT) : mb.text;
        ctx.save();
        ctx.font = `900 ${Math.round((mb.fontSize || 62) * sc)}px "Montserrat", "Arial Black", sans-serif`;
        const tw = ctx.measureText(txt).width;
        const pw = tw + Math.round(66 * sc);
        const ph = Math.round(108 * sc);
        const px = W * (mb.x != null ? mb.x : 0.5);
        const py = H * (mb.y != null ? mb.y : 0.42);
        ctx.translate(px, py);
        ctx.scale(pop, pop);
        if (mb.box !== false) {
          rrect(ctx, -pw * 0.5, -ph * 0.5 + 6 * sc, pw, ph, 22 * sc);
          ctx.fillStyle = '#1e293b'; ctx.fill();
          rrect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 22 * sc);
          ctx.fillStyle = mb.bg || '#fde047'; ctx.fill();
          ctx.lineWidth = Math.max(4, 6 * sc); ctx.strokeStyle = '#1e293b'; ctx.stroke();
        }
        ctx.fillStyle = mb.fg || '#0f172a';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, 0, 2 * sc);
        ctx.restore();
      }
    }

    // Speech Bubbles above Clay Characters (Video 1!)
    if (Array.isArray(scene.bubbles)) {
      scene.bubbles.forEach((b) => {
        const at = b.at || 0.2;
        if (localT < at || (b.endAt != null && localT > b.endAt)) return;
        const pop = C.easeOutBack(C.clamp((localT - at) / 0.30, 0, 1));
        ctx.save();
        ctx.font = `700 ${Math.round(30 * sc)}px "Segoe UI", "Inter", sans-serif`;
        const tw = ctx.measureText(b.text).width;
        const bw = tw + Math.round(58 * sc);
        const bh = Math.round(74 * sc);
        const bx = W * (b.x != null ? b.x : 0.5);
        const by = H * (b.y != null ? b.y : 0.26);
        ctx.translate(bx, by);
        ctx.scale(pop, pop);
        ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 18 * sc; ctx.shadowOffsetY = 8 * sc;
        rrect(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 22 * sc);
        ctx.fillStyle = b.bg || 'rgba(248, 250, 252, 0.96)';
        ctx.fill();
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.fillStyle = b.fg || '#0f172a';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(b.text, 0, 2 * sc);
        ctx.restore();
      });
    }

    // Bold CTA Banner (Ending Video 1: "Komen ...")
    if (scene.ctaBanner) {
      const cta = scene.ctaBanner;
      const at = cta.at || 0.25;
      if (localT >= at) {
        const pop = C.easeOutBack(C.clamp((localT - at) / 0.40, 0, 1));
        ctx.save();
        ctx.translate(W * 0.5, H * (isVert ? 0.17 : 0.16));
        ctx.scale(pop, pop);
        if (cta.sub) {
          ctx.font = `700 ${Math.round(30 * sc)}px "Segoe UI", sans-serif`;
          ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 12 * sc;
          ctx.fillText(cta.sub, 0, -68 * sc);
          ctx.shadowBlur = 0;
        }
        ctx.font = `900 ${Math.round(46 * sc)}px "Montserrat", "Arial Black", sans-serif`;
        const tw = ctx.measureText(cta.text).width;
        const bw = tw + Math.round(92 * sc);
        const bh = Math.round(96 * sc);
        rrect(ctx, -bw * 0.5, -bh * 0.5 + 8 * sc, bw, bh, 24 * sc);
        ctx.fillStyle = '#052e16'; ctx.fill();
        rrect(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 24 * sc);
        ctx.fillStyle = '#22c55e'; ctx.fill();
        ctx.fillStyle = '#052e16'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(cta.text, 0, 2 * sc);
        ctx.restore();
      }
    }
  }

  // 5. Iconic Dual-Style Karaoke Caption (Yellow Navy-Bordered Highlight Pill!)
  function normalizeWord(w) {
    return String(w || '').replace(/^\uFEFF/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  function unpackWord(item) {
    if (!item) return { word: '', start: 0, end: 0 };
    if (Array.isArray(item)) return { word: String(item[0] || '').replace(/^\uFEFF/, ''), start: +item[1] || 0, end: +item[2] || 0 };
    return { word: String(item.word || '').replace(/^\uFEFF/, ''), start: +item.start || 0, end: +item.end || 0 };
  }

  function drawCaption(ctx, W, H, episode, scene, words, t) {
    const C = global.BizCore;
    if (!Array.isArray(words) || !words.length || (scene && scene.hideCaption)) return;
    const norm = words.map(unpackWord);
    let activeIdx = -1;
    for (let i = 0; i < norm.length; i++) {
      if (t >= norm[i].start && t <= norm[i].end + 0.14) { activeIdx = i; break; }
      if (t >= norm[i].start) activeIdx = i;
    }
    if (activeIdx < 0 || t > norm[activeIdx].end + 0.5) return;

    const maxW = episode.captionMaxWords != null ? episode.captionMaxWords : 3;
    const grp = Math.floor(activeIdx / maxW) * maxW;
    const slice = norm.slice(grp, grp + maxW).filter((x) => x.word.trim().length > 0);
    if (!slice.length) return;

    const hlSet = new Set([].concat(episode.highlightWords || [], (scene && scene.highlightWords) || []).map(normalizeWord));
    const isVert = H > W;
    const sc = isVert ? (W / 1080) : (H / 1080);
    const hasPhone = !!(scene && scene.phoneMockup && (Math.max(0, t - (scene.start || 0)) >= (scene.phoneMockup.at || 0.1)));
    const fontSize = Math.round((isVert ? 60 : 54) * sc);
    // Automatically jump caption above smartphone mockup when phone is visible!
    const y = Math.round(H * (hasPhone ? (isVert ? 0.135 : 0.88) : (isVert ? 0.725 : 0.86)));

    const age = Math.max(0, t - slice[0].start);
    const pop = 0.93 + 0.07 * C.springPop(C.clamp(age / 0.16, 0, 1));

    ctx.save();
    ctx.translate(W * 0.5, y);
    ctx.scale(pop, pop);
    ctx.font = `900 ${fontSize}px "Montserrat", "Segoe UI Black", "Arial Black", sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';

    const spaceW = ctx.measureText(' ').width * 1.05;
    const pillPadX = Math.round(18 * sc);
    const items = slice.map((w, idx) => {
      const txt = w.word.trim();
      const isSpoken = (grp + idx) === activeIdx;
      const isHL = hlSet.has(normalizeWord(txt)) || /^\d/.test(txt);
      const tw = ctx.measureText(txt).width;
      const boxW = isHL ? tw + pillPadX * 2 : tw;
      return { txt, isSpoken, isHL, tw, boxW };
    });

    const totalW = items.reduce((a, b) => a + b.boxW, 0) + spaceW * Math.max(0, items.length - 1);
    const maxAllowed = W * 0.88;
    if (totalW > maxAllowed) ctx.scale(maxAllowed / totalW, maxAllowed / totalW);

    let cx = -totalW * 0.5;
    const strokeW = Math.max(7, Math.round(fontSize * 0.18));

    items.forEach((it) => {
      if (it.isHL) {
        // Signature Yellow Navy-Bordered Highlight Pill (Video 2!)
        const ph = Math.round(fontSize * 1.40);
        rrect(ctx, cx, -ph * 0.5 + 5 * sc, it.boxW, ph, 16 * sc);
        ctx.fillStyle = '#0f172a'; ctx.fill();
        rrect(ctx, cx, -ph * 0.5, it.boxW, ph, 16 * sc);
        ctx.fillStyle = '#facc15'; ctx.fill();
        ctx.lineWidth = Math.max(4, Math.round(5.5 * sc));
        ctx.strokeStyle = '#0f172a'; ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.fillText(it.txt, cx + pillPadX, 2 * sc);
      } else {
        ctx.lineWidth = strokeW;
        ctx.strokeStyle = '#0f172a';
        ctx.strokeText(it.txt, cx, 0);
        ctx.fillStyle = it.isSpoken ? '#ffffff' : 'rgba(241, 245, 249, 0.90)';
        ctx.fillText(it.txt, cx, 0);
      }
      cx += it.boxW + spaceW;
    });

    ctx.restore();
  }

  function renderUI(ctx, W, H, episode, scene, words, t) {
    drawBrandBadge(ctx, W, H, episode);
    drawLedgerCard(ctx, W, H, scene, t);
    drawPhoneMockup(ctx, W, H, scene, t);
    drawSceneCallouts(ctx, W, H, scene, t);
    drawCaption(ctx, W, H, episode, scene, words, t);
  }

  global.BizUI = {
    renderUI,
  };
})(window);
