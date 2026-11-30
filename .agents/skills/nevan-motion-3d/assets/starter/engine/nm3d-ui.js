/* ============================================================================
   NEVAN MOTION 3D v2.0 — engine/nm3d-ui.js
   Sistem Overlay UI 2D Glassmorphism HYPER-INTERAKTIF:
     - Lintasan kursor melengkung (Bézier) + efek hover + klik ripple
     - Drag-and-drop video nyata + sinar laser pemindai (laser scan)
     - Efek ketik langsung (typewriter + blinking caret)
     - Equalizer audio reaktif terhadap suara VO (speechEnergy)
     - Burst partikel konfeti & kilau deterministik saat aksi berhasil
     - Sapuan kilau kaca (gloss sheen) & caption karaoke spring-pop
   ============================================================================ */
import {
  clamp,
  lerp,
  easeOutCubic,
  easeInOutCubic,
  smootherstep,
  springPop,
  evalCursorPath,
  typewriterText,
  renderConfettiBurst,
} from './nm3d-core.js';

const ICONS = {
  cube: `<svg viewBox="0 0 32 32" width="44" height="44" fill="none"><path d="M16 4L27 10.2V21.8L16 28L5 21.8V10.2L16 4Z" fill="#fb923c" stroke="#ea580c" stroke-width="2"/><path d="M16 4V16M16 16L27 10.2M16 16L5 10.2" stroke="#fff7ed" stroke-width="2"/></svg>`,
  ae: `<svg viewBox="0 0 40 40" width="44" height="44"><rect width="40" height="40" rx="10" fill="#1e1b4b"/><text x="20" y="27" text-anchor="middle" fill="#a5b4fc" font-size="18" font-weight="800" font-family="Segoe UI,sans-serif">Ae</text></svg>`,
  sparkle: `<svg viewBox="0 0 32 32" width="40" height="40" fill="none"><path d="M16 3C16.8 11 21 15.2 29 16C21 16.8 16.8 21 16 29C15.2 21 11 16.8 3 16C11 15.2 15.2 11 16 3Z" fill="url(#gSp)"/><defs><linearGradient id="gSp" x1="3" y1="3" x2="29" y2="29"><stop stop-color="#38bdf8"/><stop offset="0.5" stop-color="#6366f1"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs></svg>`,
  code: `<svg viewBox="0 0 32 32" width="42" height="42" fill="none"><rect width="32" height="32" rx="8" fill="#0f766e"/><path d="M12 11L7 16L12 21M20 11L25 16L20 21M18 9L14 23" stroke="#ccfbf1" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  sun: `<svg viewBox="0 0 32 32" width="44" height="44" fill="none"><circle cx="16" cy="16" r="5" fill="#ea580c"/><path d="M16 3V8M16 24V29M3 16H8M24 16H29M6.8 6.8L10.3 10.3M21.7 21.7L25.2 25.2M25.2 6.8L21.7 10.3M10.3 21.7L6.8 25.2" stroke="#f97316" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  mic: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>`,
  wave: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 12v0M8 8v8M12 5v14M16 9v6M20 12v0"/></svg>`,
  user: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`,
  clapper: `<svg viewBox="0 0 36 36" width="38" height="38" fill="none"><rect x="4" y="13" width="28" height="19" rx="4" fill="#4f46e5"/><path d="M4 13L31 7L33 13H4Z" fill="#818cf8"/><path d="M10 11.5L13 8M18 10L21 6.5M26 8.5L28 6" stroke="#ffffff" stroke-width="2.2"/></svg>`,
  antigravity: `<svg viewBox="0 0 48 48" width="54" height="54" fill="none"><path d="M24 6L40 40H31L24 24L17 40H8L24 6Z" fill="url(#gAg)"/><defs><linearGradient id="gAg" x1="8" y1="6" x2="40" y2="40"><stop stop-color="#3b82f6"/><stop offset="0.5" stop-color="#10b981"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs></svg>`,
  folder: `<svg viewBox="0 0 32 32" width="34" height="34" fill="none"><path d="M4 9C4 7.3 5.3 6 7 6H12.8L15.4 8.8H25C26.7 8.8 28 10.1 28 11.8V23C28 24.7 26.7 26 25 26H7C5.3 26 4 24.7 4 23V9Z" fill="#3b82f6"/><path d="M4 12.5H28V23C28 24.7 26.7 26 25 26H7C5.3 26 4 24.7 4 23V12.5Z" fill="#60a5fa"/></svg>`,
  cpu: `<svg viewBox="0 0 32 32" width="34" height="34" fill="none"><rect x="8" y="8" width="16" height="16" rx="4" fill="#6366f1"/><rect x="12" y="12" width="8" height="8" rx="2" fill="#e0e7ff"/><path d="M12 4V8M20 4V8M12 24V28M20 24V28M4 12H8M4 20H8M24 12H28M24 20H28" stroke="#818cf8" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  layers: `<svg viewBox="0 0 32 32" width="34" height="34" fill="none"><path d="M16 5L28 11L16 17L4 11L16 5Z" fill="#38bdf8"/><path d="M4 16.5L16 22.5L28 16.5" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 21.5L16 27.5L28 21.5" stroke="#6366f1" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  bolt: `<svg viewBox="0 0 32 32" width="34" height="34" fill="none"><path d="M18 3L7 18H15L14 29L25 14H17L18 3Z" fill="#f59e0b" stroke="#fbbf24" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  rocket: `<svg viewBox="0 0 32 32" width="34" height="34" fill="none"><path d="M16 4C21 7 23 13 23 19L19 23H13L9 19C9 13 11 7 16 4Z" fill="#10b981"/><circle cx="16" cy="13" r="3" fill="#ecfdf5"/><path d="M9 17L5 21L9 22M23 17L27 21L23 22M13 24L16 29L19 24" fill="#34d399"/></svg>`,
  check: `<svg viewBox="0 0 32 32" width="34" height="34" fill="none"><circle cx="16" cy="16" r="13" fill="#10b981"/><path d="M10.5 16.2L14.3 20L22 12.2" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

function iconHtml(name) {
  return ICONS[name] || ICONS.sparkle;
}

function renderCursorLayer(cur, color = '#38bdf8') {
  if (!cur || !cur.visible) return '';
  let rippleHtml = '';
  if (cur.ripple > 0 && cur.ripple < 1) {
    const rSz = Math.round(lerp(14, 74, easeOutCubic(cur.ripple)));
    const rOp = (1 - cur.ripple).toFixed(2);
    rippleHtml = `<div style="position:absolute;left:${cur.clickX}px;top:${cur.clickY}px;width:${rSz}px;height:${rSz}px;border-radius:50%;border:4px solid ${color};opacity:${rOp};transform:translate(-50%,-50%);pointer-events:none;z-index:58;"></div>`;
  }
  const sc = cur.pressed ? 0.84 : 1.0;
  return `${rippleHtml}<div class="nm-cursor" style="left:${cur.x}px;top:${cur.y}px;opacity:${cur.opacity.toFixed(2)}">
    <div style="transform:scale(${sc});transform-origin:4px 4px;filter:drop-shadow(0 8px 14px rgba(15,23,42,0.38));">
      <svg width="36" height="40" viewBox="0 0 28 32" fill="none">
        <path d="M3 2L24 15.5L14.8 17.4L19.5 27L15.4 29L10.7 19.3L4.2 25.5L3 2Z" fill="#0f172a" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>
      </svg>
    </div>
  </div>`;
}

function macHeader(title, stepTag) {
  return `<div class="nm-mac-bar">
    <div class="nm-mac-dots">
      <span style="background:#ff5f56"></span>
      <span style="background:#ffbd2e"></span>
      <span style="background:#27c93f"></span>
    </div>
    <div class="nm-mac-title">${escapeHtml(title || 'Nevan Motion 3D')}</div>
    ${stepTag ? `<div class="nm-mac-tag">${escapeHtml(stepTag)}</div>` : '<div style="width:88px"></div>'}
  </div>`;
}

function shimmerStyle(t, speed = 1.15) {
  const pos = Math.round(((t * speed) % 1.6 - 0.3) * 140);
  return `background-image:linear-gradient(110deg, transparent ${pos - 22}%, rgba(255,255,255,0.42) ${pos}%, transparent ${pos + 22}%);`;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildCaptionGroups(words, maxWords = 3) {
  const groups = [];
  if (!Array.isArray(words) || !words.length) return groups;

  let cur = [];
  let charLen = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const tok = String(w[0] || '');
    const st = Number(w[1] || 0);
    const en = Number(w[2] || st + 0.15);
    const prevEnd = cur.length ? cur[cur.length - 1].en : st;
    const bigPause = cur.length > 0 && (st - prevEnd > 0.45);
    const endPunct = cur.length > 0 && /[.!?]$/.test(cur[cur.length - 1].tok);

    if (cur.length > 0 && (cur.length >= maxWords || charLen + tok.length > 23 || bigPause || endPunct)) {
      groups.push({ start: cur[0].st, end: cur[cur.length - 1].en, words: cur });
      cur = [];
      charLen = 0;
    }
    cur.push({ tok, st, en });
    charLen += tok.length + 1;
  }
  if (cur.length) {
    groups.push({ start: cur[0].st, end: cur[cur.length - 1].en, words: cur });
  }
  return groups;
}

export class MotionUIOverlay {
  constructor(cfg = {}, words = []) {
    this.cfg = cfg;
    this.motionOnly = (cfg.mode === 'motion-only') || (document.body.dataset.mode === 'motion-only');
    this.captionGroups = buildCaptionGroups(words, cfg.caption?.maxWordsPerGroup || 3);

    this.elBrand = document.getElementById('nm-brand-bar');
    this.elStep = document.getElementById('nm-step-pill');
    this.elStage = document.getElementById('nm-ui-stage');
    this.elCaption = document.getElementById('nm-caption-wrap');
    this._lastStepHtml = '';
    this._lastStageHtml = '';
    this._lastCapHtml = '';

    this._renderBrand();
  }

  _renderBrand() {
    const b = this.cfg.brand || {};
    const handle = b.handle || '@nevanmotion';
    const avText = b.avatarText || 'N';
    const avBg = b.avatarBg || '#2563eb';
    const logoText = b.logoText || 'N';
    const logoBg = b.logoBg || '#0f172a';
    const logoAccent = b.logoAccent || '#38bdf8';

    this.elBrand.innerHTML = `
      <div class="nm-handle-pill">
        <div class="nm-handle-avatar" style="background:${escapeHtml(avBg)}">${escapeHtml(avText)}</div>
        <span>${escapeHtml(handle)}</span>
      </div>
      <div class="nm-logo-box" style="background:${escapeHtml(logoBg)};border-color:${escapeHtml(logoAccent)}44">
        <span style="color:#ffffff">${escapeHtml(logoText)}</span>
        <i class="nm-logo-dot" style="background:${escapeHtml(logoAccent)}"></i>
      </div>
    `;
  }

  update(t, scene, lt, speechEnergy = 0, trans = null) {
    this._updateStepPill(scene, lt, trans);
    const uiFeedback = this._updateStage(scene, lt, t, speechEnergy, trans);
    this._updateCaption(t);
    return uiFeedback;
  }

  _updateStepPill(scene, lt, trans) {
    if (!scene || !scene.stepPill) {
      this.elStep.style.opacity = '0';
      if (this._lastStepHtml !== '') {
        this.elStep.innerHTML = '';
        this._lastStepHtml = '';
      }
      return;
    }
    const outP = trans?.outProgress || 0;
    const enterP = smootherstep(clamp((lt - 0.12) / 0.38, 0, 1));
    const exitFade = 1 - outP;
    const isLight = Boolean(scene.stepPillLight);
    this.elStep.style.opacity = String((enterP * exitFade).toFixed(3));
    const ty = lerp(-24, 0, enterP) - outP * 26;
    const sc = lerp(0.86, 1.0, enterP) * lerp(1.0, 0.90, outP);
    this.elStep.style.transform = `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)})`;
    const h = `<div class="nm-step-badge ${isLight ? 'is-light' : ''}">${escapeHtml(scene.stepPill)}</div>`;
    if (h !== this._lastStepHtml) {
      this.elStep.innerHTML = h;
      this._lastStepHtml = h;
    }
  }

  _updateStage(scene, lt, t, speechEnergy, trans) {
    const ui = scene?.ui;
    const feedback = { lookX: 0, lookY: 0.12, sweepX: 0, reactMood: null };
    const is3dHero = !ui || ui.type === 'none';

    if (is3dHero && !this.motionOnly) {
      if (this._lastStageHtml !== '') {
        this.elStage.innerHTML = '';
        this._lastStageHtml = '';
      }
      if (scene?.env === 'tabletShowcase') {
        return { lookX: 0.58, lookY: 0.18, sweepX: 0.5, reactMood: 'happy' };
      }
      return feedback;
    }

    // Animasi keluar (exit) & masuk (enter) jendela UI 2D tersinkron halus dengan transisi adegan!
    const outP = trans?.outProgress || 0;
    const inStart = (scene.start || 0) > 0 ? 0.14 : 0.0;
    const inU = clamp((lt - inStart) / 0.44, 0, 1);
    const winPop = springPop(Math.max(0, lt - inStart), 0.42, 10.5, 6.8) * (1 - outP * 0.14);
    const winOp = clamp(inU * 1.4, 0, 1) * (1 - outP);
    const stageTy = lerp(34, 0, easeOutCubic(inU)) - outP * 44;
    this.elStage.style.transform = `translateY(${stageTy.toFixed(1)}px)`;
    this.elStage.style.opacity = String(clamp(1 - outP * 1.1, 0, 1).toFixed(3));
    this.elStage.classList.toggle('is-3d-hero', Boolean(this.motionOnly && is3dHero));

    let heroHtml = '';
    if (!is3dHero) {
      switch (ui.type) {
        case 'rejectionCards':
          heroHtml = this._renderRejectionCards(ui, lt, t, feedback);
          break;
        case 'checklistCard':
          heroHtml = this._renderChecklistCard(ui, lt, t, winPop, winOp, feedback);
          break;
        case 'installerWidget':
          heroHtml = this._renderInstallerWidget(ui, lt, t, winPop, winOp, feedback);
          break;
        case 'dropzoneAnalyzer':
          heroHtml = this._renderDropzoneAnalyzer(ui, lt, t, winPop, winOp, feedback);
          break;
        case 'skillBuilderWidget':
          heroHtml = this._renderSkillBuilderWidget(ui, lt, t, winPop, winOp, feedback);
          break;
        case 'darkGlassAudioPanel':
          heroHtml = this._renderDarkGlassAudioPanel(ui, lt, t, speechEnergy, winPop, winOp, feedback);
          break;
        case 'renderDashboardWidget':
          heroHtml = this._renderRenderDashboardWidget(ui, lt, t, winPop, winOp, feedback);
          break;
        case 'ctaFloatingCard':
          heroHtml = this._renderCtaFloatingCard(ui, lt, t, feedback);
          break;
        case 'workflowDiagram':
          heroHtml = this._renderWorkflowDiagram(ui, lt, t, winPop, winOp, feedback);
          break;
        case 'bentoShowcase':
          heroHtml = this._renderBentoShowcase(ui, lt, t, speechEnergy, winPop, winOp, feedback);
          break;
        default:
          heroHtml = '';
      }
    }

    let html = heroHtml;
    if (this.motionOnly) {
      const headHtml = this._renderHeadline(scene, lt, t, winOp);
      const hlHtml = this._renderHighlights(scene, lt, t, speechEnergy, winOp);
      const trackHtml = this._renderStepTrack(scene, lt, winOp);
      const tiltY = (feedback.lookX * 3.8 + Math.sin(t * 0.85) * 1.15).toFixed(2);
      const tiltX = (Math.cos(t * 0.72) * 1.1 - speechEnergy * 0.7).toFixed(2);
      const floatY = (Math.sin(t * 1.55) * 4.5).toFixed(1);
      const centerBlock = is3dHero
        ? `<div class="nm-mo-3d-window"></div>`
        : `<div class="nm-mo-hero" style="transform:perspective(1400px) rotateY(${tiltY}deg) rotateX(${tiltX}deg) translateY(${floatY}px)">${heroHtml}</div>`;
      html = `<div class="nm-mo-stack ${is3dHero ? 'is-3d-hero' : ''}">
        ${headHtml}
        ${centerBlock}
        ${hlHtml}
        ${trackHtml}
      </div>`;
    }

    if (html !== this._lastStageHtml) {
      this.elStage.innerHTML = html;
      this._lastStageHtml = html;
    }
    return feedback;
  }

  // 1. REJECTION CARDS v2 (Shake stamp ✕ + Red slash + Dim fokus + Hero Confetti + Sheen!)
  _renderRejectionCards(ui, lt, t, fb) {
    const heroAt = ui.heroBadge?.at ?? 2.4;
    const heroActive = lt >= heroAt;
    const dimRatio = heroActive ? easeOutCubic(clamp((lt - heroAt) / 0.35, 0, 1)) : 0;

    // Umpan balik tatapan C2-smooth ke karakter 3D: meluncur lembut kiri -> tengah -> kanan -> bersinar!
    const cardList = ui.cards || [];
    let smoothX = -0.52;
    let latestDt = 99;
    cardList.forEach((c, idx) => {
      const at = c.at ?? idx * 0.6;
      const goal = cardList.length > 1 ? lerp(-0.56, 0.56, idx / (cardList.length - 1)) : 0;
      if (lt >= at) {
        const p = smootherstep((lt - at) / 0.55);
        smoothX = lerp(smoothX, goal, p);
        latestDt = lt - at;
      }
    });
    if (heroActive) {
      const hp = smootherstep((lt - heroAt) / 0.55);
      fb.lookX = lerp(smoothX, 0, hp);
      fb.lookY = lerp(0.45, 0.36, hp);
      fb.sweepX = fb.lookX;
      fb.reactMood = (lt - heroAt < 1.6) ? 'excited' : 'happy';
    } else if (cardList.length) {
      fb.lookX = smoothX; fb.lookY = 0.45; fb.sweepX = smoothX;
      fb.reactMood = latestDt < 0.42 ? 'surprised' : 'curious';
    }

    const cards = (ui.cards || []).map((c, idx) => {
      const at = c.at ?? idx * 0.6;
      const dt = lt - at;
      if (dt < 0) return `<div class="nm-rej-card" style="opacity:0"></div>`;
      const p = springPop(dt, 0.40, 11.5, 6.4);
      const op = clamp(dt / 0.14, 0, 1) * lerp(1, 0.72, dimRatio);
      // Stamp X jatuh 0.16s setelah kartu muncul + goyang penolakan!
      const xDt = dt - 0.14;
      const xPop = xDt > 0 ? springPop(xDt, 0.28, 13, 6.0) : 0;
      const shake = xDt > 0 && xDt < 0.34 ? Math.sin(xDt * 38) * (1 - xDt / 0.34) * 4.5 : 0;
      const slashW = xDt > 0 ? Math.round(easeOutCubic(clamp(xDt / 0.22, 0, 1)) * 100) : 0;
      const sc = (0.74 + 0.26 * p) * lerp(1, 0.94, dimRatio);

      return `<div class="nm-rej-card" style="opacity:${op.toFixed(2)};transform:translateY(${lerp(32, 0, easeOutCubic(clamp(dt / 0.28, 0, 1))).toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${shake.toFixed(2)}deg)">
        <div class="nm-rej-x" style="transform:scale(${xPop.toFixed(3)})">✕</div>
        <div class="nm-rej-icon">${iconHtml(c.icon)}</div>
        <div class="nm-rej-label">${escapeHtml(c.label)}</div>
        <div class="nm-rej-slash" style="width:${slashW}%"></div>
      </div>`;
    }).join('');

    let heroHtml = '';
    if (ui.heroBadge) {
      const hb = ui.heroBadge;
      const dt = lt - heroAt;
      if (dt >= 0) {
        const p = springPop(dt, 0.48, 11.5, 6.0);
        const op = clamp(dt / 0.14, 0, 1);
        const pulse = 1 + Math.sin(dt * 4.5) * 0.018;
        heroHtml = `<div style="position:relative;display:inline-flex;justify-content:center;">
          ${renderConfettiBurst(lt, heroAt + 0.06, 260, 48, 16)}
          <div class="nm-hero-pill" style="opacity:${op.toFixed(2)};transform:translateY(${lerp(28, 0, easeOutCubic(clamp(dt / 0.26, 0, 1))).toFixed(1)}px) scale(${((0.72 + 0.28 * p) * pulse).toFixed(3)});${shimmerStyle(t, 0.9)}">
            <div class="nm-hero-icon">${iconHtml(hb.icon || 'sparkle')}</div>
            <div class="nm-hero-txt">
              <div class="nm-hero-eyebrow">${escapeHtml(hb.eyebrow || 'DIBUAT PAKAI')}</div>
              <div class="nm-hero-title">${escapeHtml(hb.title || 'Nevan Motion 3D')}</div>
            </div>
            <div class="nm-hero-check" style="transform:scale(${springPop(dt - 0.12, 0.34).toFixed(3)})">✓</div>
          </div>
        </div>`;
      }
    }

    return `<div class="nm-rej-wrap">
      <div class="nm-rej-row">${cards}</div>
      ${heroHtml}
    </div>`;
  }

  // 2. CHECKLIST CARD v2 (Live Progress Bar + Counter + Highlight Flash + Confetti)
  _renderChecklistCard(ui, lt, t, winPop, winOp, fb) {
    const list = ui.items || [];
    let doneCount = 0;
    let lastAt = 0;
    let freshDt = 99;

    const items = list.map((it, idx) => {
      const at = it.at ?? 0.3 + idx * 0.85;
      if (at > lastAt) lastAt = at;
      const dt = lt - at;
      if (dt < 0) return '';
      doneCount++;
      freshDt = dt;
      const op = clamp(dt / 0.18, 0, 1);
      const tx = lerp(-26, 0, easeOutCubic(clamp(dt / 0.28, 0, 1)));
      const chkSc = springPop(dt - 0.06, 0.35, 12.5, 6.2);
      const isFresh = dt >= 0 && dt < 0.72;
      return `<div class="nm-chk-row ${isFresh ? 'is-fresh' : ''}" style="opacity:${op.toFixed(2)};transform:translateX(${tx.toFixed(1)}px)">
        <div class="nm-chk-text">${escapeHtml(it.text)}</div>
        <div class="nm-chk-dot" style="transform:scale(${chkSc.toFixed(3)})">✓</div>
      </div>`;
    }).join('');

    const pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;
    const allDone = doneCount === list.length && list.length > 0;
    const badgeWob = 8 + Math.sin(t * 3.8) * 5;

    let smoothLookX = 0;
    let smoothSweep = -0.35;
    list.forEach((it, idx) => {
      const at = it.at ?? 0.3 + idx * 0.85;
      if (lt >= at) {
        const sp = smootherstep((lt - at) / 0.55);
        smoothLookX = lerp(smoothLookX, idx === list.length - 1 ? 0.12 : 0.30, sp);
        smoothSweep = lerp(smoothSweep, lerp(-0.35, 0.45, (idx + 1) / list.length), sp);
      }
    });
    fb.lookX = smoothLookX;
    fb.lookY = 0.42;
    fb.sweepX = smoothSweep;
    fb.reactMood = allDone ? 'excited' : freshDt < 0.65 ? 'happy' : 'smile';

    return `<div class="nm-glass-card nm-chk-card" style="opacity:${winOp.toFixed(2)};transform:scale(${(0.92 + 0.08 * winPop).toFixed(3)})">
      <div class="nm-chk-top">
        <div class="nm-chk-track"><div class="nm-chk-fill" style="width:${pct}%;${shimmerStyle(t, 1.3)}"></div></div>
        <div class="nm-chk-counter ${allDone ? 'is-done' : ''}">${doneCount}/${list.length}</div>
      </div>
      <div class="nm-chk-list">${items}</div>
      <div class="nm-float-badge" style="transform:rotate(${badgeWob.toFixed(1)}deg)">${iconHtml(ui.badgeIcon || 'clapper')}</div>
      ${allDone ? renderConfettiBurst(lt, lastAt + 0.08, 860, 290, 14) : ''}
    </div>`;
  }

  // 3. INSTALLER WIDGET v2 (Multi-Waypoint Bézier Cursor + Hover Glow + Ripple + Confetti)
  _renderInstallerWidget(ui, lt, t, winPop, winOp, fb) {
    const clickAt = ui.clickAt ?? 0.85;
    const doneAt = ui.doneAt ?? 2.35;
    const isBusy = lt >= clickAt && lt < doneAt;
    const isDone = lt >= doneAt;
    const prog = isDone ? 100 : isBusy ? Math.round(easeInOutCubic((lt - clickAt) / Math.max(0.2, doneAt - clickAt)) * 100) : 0;

    // Cari timestamp pilihan kedua di grup kanan untuk diklik kursor!
    let selAt = doneAt + 1.1;
    (ui.rightGroups || []).forEach(g => {
      (g.items || []).forEach(it => {
        if (it.selected && typeof it.at === 'number') selAt = it.at;
      });
    });

    const cur = evalCursorPath(lt, [
      { t: 0.15, x: 110, y: 390 },
      { t: clickAt, x: 220, y: 274, click: true, arc: -28 },
      { t: doneAt + 0.35, x: 225, y: 274, arc: 0 },
      { t: selAt, x: 660, y: 318, click: true, arc: -48, linger: 1.2 },
    ]);

    const curNormX = clamp((cur.x - 460) / 360, -0.7, 0.7);
    fb.lookX = cur.visible ? curNormX : 0.35;
    fb.lookY = 0.48;
    fb.sweepX = fb.lookX;
    fb.reactMood = (isDone && lt - doneAt < 1.1) ? 'excited' : (lt >= selAt ? 'happy' : isBusy ? 'focused' : 'smile');

    const btnHover = !isBusy && !isDone && cur.visible && Math.hypot(cur.x - 220, cur.y - 274) < 85;
    const btnClass = isDone ? 'is-done' : isBusy ? 'is-busy' : btnHover ? 'is-idle is-hover' : 'is-idle';
    const btnText = isDone ? `✓ ${ui.buttonDone || 'Terinstal'}` : isBusy ? (ui.buttonBusy || 'Menginstal...') : `⬇ ${ui.buttonIdle || 'Install'}`;
    const btnPress = Math.abs(lt - clickAt) < 0.15 ? 0.93 : btnHover ? 1.03 : 1.0;

    const rightHtml = (ui.rightGroups || []).map((grp) => {
      const rows = (grp.items || []).map((it) => {
        const at = it.at ?? doneAt + 0.3;
        const active = lt >= at;
        const hi = active && it.selected;
        const popSc = active ? (0.94 + 0.06 * springPop(lt - at, 0.34)) : 0.98;
        const dim = !active ? 0.35 : 1;
        return `<div class="nm-opt-item ${hi ? 'is-selected' : ''}" style="opacity:${dim};transform:scale(${popSc.toFixed(3)})">
          <span class="nm-opt-bullet ${active ? 'is-on' : ''}">${it.checked ? '✓' : '●'}</span>
          <span class="nm-opt-lbl">${escapeHtml(it.label)}</span>
          ${it.tag ? `<span class="nm-opt-tag">${escapeHtml(it.tag)}</span>` : ''}
        </div>`;
      }).join('');
      return `<div class="nm-opt-group">
        <div class="nm-opt-head">${escapeHtml(grp.heading)}</div>
        ${rows}
      </div>`;
    }).join('');

    return `<div class="nm-mac-win" style="opacity:${winOp.toFixed(2)};transform:scale(${(0.92 + 0.08 * winPop).toFixed(3)})">
      ${macHeader(ui.windowTitle, ui.stepTag)}
      <div class="nm-inst-grid">
        <div class="nm-inst-left">
          <div class="nm-inst-icon" style="transform:scale(${isDone ? (1 + Math.sin(t * 5) * 0.05).toFixed(3) : 1})">${iconHtml(ui.appIcon || 'antigravity')}</div>
          <div class="nm-inst-name">${escapeHtml(ui.appName || 'Antigravity')}</div>
          <div class="nm-inst-btn ${btnClass}" style="transform:scale(${btnPress});${isBusy ? shimmerStyle(t, 1.8) : ''}">${escapeHtml(btnText)}</div>
          <div class="nm-prog-row">
            <div class="nm-prog-track"><div class="nm-prog-fill ${isDone ? 'is-done' : ''}" style="width:${prog}%;${shimmerStyle(t, 1.6)}"></div></div>
            <div class="nm-prog-pct">${prog}%</div>
          </div>
        </div>
        <div class="nm-inst-right">${rightHtml}</div>
      </div>
      ${renderConfettiBurst(lt, doneAt, 220, 268, 14)}
      ${renderCursorLayer(cur, '#38bdf8')}
    </div>`;
  }

  // 4. DROPZONE ANALYZER v2 (Drag-and-Drop Nyata + Sinar Laser Scan + Confetti!)
  _renderDropzoneAnalyzer(ui, lt, t, winPop, winOp, fb) {
    const dropAt = ui.dropAt ?? 1.4;
    const dragStart = Math.max(0.25, dropAt - 0.85);
    const isDragging = lt >= dragStart && lt < dropAt;
    const dropped = lt >= dropAt;
    const dropP = dropped ? springPop(lt - dropAt, 0.45, 11.5, 6.2) : 0;

    const steps = ui.steps || [];
    const lastAt = steps.length ? (steps[steps.length - 1].at ?? 4.6) + 0.45 : 4.6;
    const prog = lt < dropAt ? 0 : Math.round(clamp((lt - dropAt) / Math.max(0.5, lastAt - dropAt), 0, 1) * 100);
    const isScanning = dropped && prog < 100;
    const scanY = Math.round((0.5 + 0.46 * Math.sin(lt * 7.5)) * 100);

    // Kursor nyata menggeret file dari pojok kiri masuk ke tengah dropzone!
    const cur = evalCursorPath(lt, [
      { t: dragStart - 0.1, x: -30, y: 120 },
      { t: dragStart, x: 40, y: 145, click: true, arc: -18 },
      { t: dropAt, x: 210, y: 230, arc: -42, linger: 0.45 },
    ]);

    const bannerAtPreview = ui.footerBanner?.at ?? 5.2;
    let dzLook = -0.58;
    if (lt >= dragStart) dzLook = lerp(dzLook, -0.35, smootherstep((lt - dragStart) / Math.max(0.25, dropAt - dragStart)));
    if (lt >= dropAt) dzLook = lerp(dzLook, 0.38, smootherstep((lt - dropAt) / Math.max(0.5, lastAt - dropAt)));
    if (lt >= bannerAtPreview) dzLook = lerp(dzLook, 0.08, smootherstep((lt - bannerAtPreview) / 0.55));
    fb.lookX = dzLook;
    fb.lookY = 0.48;
    fb.sweepX = dzLook;
    fb.reactMood = lt >= bannerAtPreview ? 'excited' : isScanning ? 'curious' : isDragging ? 'surprised' : 'smile';

    const stepHtml = steps.map((st, i) => {
      const at = st.at ?? 1.4 + i * 0.9;
      const done = lt >= at;
      const active = !done && lt >= at - 0.85 && dropped;
      const popSc = done ? (0.95 + 0.05 * springPop(lt - at, 0.3)) : 1;
      return `<div class="nm-ana-step ${done ? 'is-done' : active ? 'is-active' : ''}" style="transform:scale(${popSc.toFixed(3)})">
        <span class="nm-ana-ico">${done ? '✓' : active ? '◌' : '•'}</span>
        <span>${escapeHtml(st.label)}</span>
      </div>`;
    }).join('');

    const toolsHtml = (ui.tools || []).map((tl, i) => {
      const at = tl.at ?? 3.5 + i * 0.35;
      const on = lt >= at;
      const sc = on ? (0.88 + 0.12 * springPop(lt - at, 0.3)) : 1;
      return `<span class="nm-tool-chip ${on ? 'is-on' : ''}" style="transform:scale(${sc.toFixed(3)})">${escapeHtml(tl.name)}</span>`;
    }).join('');

    const bannerAt = ui.footerBanner?.at ?? 5.2;
    let bannerHtml = '';
    if (ui.footerBanner && lt >= bannerAt) {
      const bp = springPop(lt - bannerAt, 0.40, 12, 6.2);
      bannerHtml = `<div class="nm-footer-banner" style="transform:scale(${(0.84 + 0.16 * bp).toFixed(3)});${shimmerStyle(t, 1.1)}">✓ ${escapeHtml(ui.footerBanner.text)}</div>`;
    }

    // Kartu file melayang mengikuti kursor selama sedang di-drag!
    const dragCard = isDragging ? `<div class="nm-drag-ghost" style="left:${cur.x - 76}px;top:${cur.y - 54}px;transform:rotate(-5deg) scale(0.92)">
      <div style="font-size:38px;line-height:1;">${escapeHtml(ui.dragIcon || '📁')}</div>
      <div class="nm-mini-vid-name" style="background:#dbeafe;color:#1d4ed8;">${escapeHtml(ui.fileLabel || 'referensi.mp4')}</div>
    </div>` : '';

    return `<div class="nm-mac-win" style="opacity:${winOp.toFixed(2)};transform:scale(${(0.92 + 0.08 * winPop).toFixed(3)})">
      ${macHeader(ui.windowTitle, ui.stepTag)}
      <div class="nm-ana-grid">
        <div class="nm-dropzone ${dropped ? 'has-file' : isDragging ? 'is-dragover' : ''}">
          ${dropped ? `
            <div class="nm-mini-vid" style="transform:scale(${(0.75 + 0.25 * dropP).toFixed(3)})">
              <div class="nm-mini-vid-thumb" style="position:relative;overflow:hidden;">
                ${this.motionOnly
                  ? `<div style="transform:scale(1.65);margin-top:12px;">${iconHtml(ui.thumbIcon || 'layers')}</div>`
                  : `<div class="nm-mini-chibi"></div>`}
                <div class="nm-mini-pill">${isScanning ? 'SCANNING...' : '3D READY ✓'}</div>
                ${isScanning ? `<div class="nm-scan-laser" style="top:${scanY}%"></div>` : ''}
              </div>
              <div class="nm-mini-vid-name">${escapeHtml(ui.fileLabel || 'referensi.mp4')}</div>
            </div>
          ` : `<div class="nm-drop-hint">${isDragging ? '⬇ Lepaskan di Sini!' : escapeHtml(ui.dropHint || '⬇ Drop File Ke Sini')}</div>`}
        </div>
        <div class="nm-ana-right">
          <div class="nm-ana-list">${stepHtml}</div>
          <div class="nm-prog-row">
            <div class="nm-prog-track"><div class="nm-prog-fill ${prog >= 100 ? 'is-done' : ''}" style="width:${prog}%;${shimmerStyle(t, 1.5)}"></div></div>
            <div class="nm-prog-pct">${prog}%</div>
          </div>
          <div class="nm-tool-row">${toolsHtml}</div>
        </div>
      </div>
      ${bannerHtml}
      ${dragCard}
      ${renderConfettiBurst(lt, bannerAt, 460, 390, 16)}
      ${renderCursorLayer(cur, '#3b82f6')}
    </div>`;
  }

  // 5. SKILL BUILDER v2 (Live Typewriter + Multi-Click Bézier Cursor + Confetti!)
  _renderSkillBuilderWidget(ui, lt, t, winPop, winOp, fb) {
    const clickAt = ui.clickAt ?? 1.45;
    const saved = lt >= clickAt + 0.14;
    const tw = typewriterText(ui.skillName || 'Skill: nevan-motion-3d', lt, 0.22, Math.max(0.55, clickAt - 0.52));

    const flowList = ui.flow || [];
    const f0 = flowList[0]?.at ?? clickAt + 1.5;
    const f1 = flowList[1]?.at ?? f0 + 0.9;
    const f2 = flowList[2]?.at ?? f1 + 0.9;

    const cur = evalCursorPath(lt, [
      { t: 0.35, x: 640, y: 320 },
      { t: clickAt, x: 465, y: 230, click: true, arc: -34 },
      { t: f0, x: 185, y: 345, click: true, arc: -26 },
      { t: f1, x: 465, y: 345, click: true, arc: -24 },
      { t: f2, x: 750, y: 345, click: true, arc: -24, linger: 0.9 },
    ]);

    fb.lookX = cur.visible ? clamp((cur.x - 460) / 360, -0.7, 0.7) : 0.4;
    fb.lookY = 0.46;
    fb.sweepX = fb.lookX;
    fb.reactMood = (lt >= f2 || (saved && lt - clickAt < 1.0)) ? 'excited' : tw.typing ? 'focused' : 'happy';

    const btnHover = !saved && cur.visible && Math.hypot(cur.x - 465, cur.y - 230) < 90;
    const press = Math.abs(lt - clickAt) < 0.14 ? 0.93 : btnHover ? 1.03 : 1.0;

    const flow = flowList.map((f, i) => {
      const at = f.at ?? 2.1 + i * 0.85;
      const on = lt >= at;
      const isLast = i === flowList.length - 1;
      const sc = on ? (0.90 + 0.10 * springPop(lt - at, 0.35)) : 1;
      return `${i > 0 ? `<div class="nm-flow-arrow ${on ? 'is-lit' : ''}">→</div>` : ''}
      <div class="nm-flow-card ${on ? (isLast ? 'is-done' : 'is-on') : ''}" style="transform:scale(${sc.toFixed(3)})">
        <div class="nm-flow-ico">${isLast ? '✓' : i === 0 ? '▶' : '✎'}</div>
        <div class="nm-flow-lbl">${escapeHtml(f.label)}</div>
      </div>`;
    }).join('');

    return `<div class="nm-mac-win" style="opacity:${winOp.toFixed(2)};transform:scale(${(0.92 + 0.08 * winPop).toFixed(3)})">
      ${macHeader(ui.windowTitle, ui.stepTag)}
      <div class="nm-sb-body">
        <div class="nm-sb-heading">${escapeHtml(ui.heading || '+ Buat Skill Permanen')}</div>
        <div class="nm-sb-input ${tw.typing ? 'is-typing' : ''}">
          <span class="nm-sb-dot"></span>
          <span>${escapeHtml(tw.text)}${tw.caret ? '<i class="nm-caret">|</i>' : ''}</span>
        </div>
        <div class="nm-sb-btn ${saved ? 'is-saved' : btnHover ? 'is-hover' : ''}" style="transform:scale(${press});${saved ? shimmerStyle(t, 1.0) : ''}">
          ${saved ? `✓ ${escapeHtml(ui.buttonDone || 'Skill Permanen Tersimpan!')}` : escapeHtml(ui.buttonIdle || 'Buat Skill Permanen')}
        </div>
        <div class="nm-flow-row">${flow}</div>
      </div>
      ${renderConfettiBurst(lt, clickAt + 0.14, 465, 228, 14)}
      ${renderConfettiBurst(lt, f2 + 0.08, 750, 340, 12)}
      ${renderCursorLayer(cur, '#10b981')}
    </div>`;
  }

  // 6. DARK GLASS AUDIO PANEL v2 (Live Voice-Reactive Equalizer + Cursor Drag VO + Confetti!)
  _renderDarkGlassAudioPanel(ui, lt, t, speechEnergy, winPop, winOp, fb) {
    const sources = (ui.sources || []).map((sr, i) => {
      const at = sr.at ?? 0.4 + i * 0.8;
      const on = lt >= at;
      const sc = on ? (0.92 + 0.08 * springPop(lt - at, 0.34)) : 0.97;
      return `<div class="nm-dg-card ${on ? 'is-lit' : ''}" style="transform:scale(${sc.toFixed(3)})">
        <div class="nm-dg-ico">${iconHtml(sr.icon || 'mic')}</div>
        <div>
          <div class="nm-dg-title">${escapeHtml(sr.title)}</div>
          <div class="nm-dg-sub">${escapeHtml(sr.sub)}</div>
        </div>
      </div>`;
    }).join('');

    const db = ui.dropBar || {};
    const dropAt = db.dropAt ?? 2.4;
    const doneAt = db.doneAt ?? 3.5;
    const isDone = lt >= doneAt;
    const flyP = clamp((lt - dropAt) / Math.max(0.2, doneAt - dropAt), 0, 1);
    const showChip = lt >= dropAt && lt < doneAt;
    const chipX = Math.round(lerp(150, 620, easeInOutCubic(flyP)));

    let dgX = -0.32;
    if (lt >= dropAt) dgX = lerp(dgX, 0.52, smootherstep((lt - dropAt) / Math.max(0.25, doneAt - dropAt)));
    if (lt >= doneAt) dgX = lerp(dgX, 0.18, smootherstep((lt - doneAt) / 0.55));
    fb.lookX = dgX;
    fb.lookY = 0.45;
    fb.sweepX = dgX;
    fb.reactMood = (isDone && lt - doneAt < 1.2) ? 'excited' : showChip ? 'curious' : 'happy';

    // 7 batang equalizer halus menari mengikuti speechEnergy yang sudah di-low-pass
    const eqBars = [0, 1, 2, 3, 4, 5, 6].map(i => {
      const h = Math.round(10 + (0.28 + speechEnergy * 0.72) * (10 + 16 * (0.5 + 0.5 * Math.sin(t * 7.5 + i * 0.85))));
      return `<i style="display:inline-block;width:5px;height:${h}px;background:${isDone ? '#34d399' : '#fde047'};border-radius:3px;"></i>`;
    }).join('');

    const cur = evalCursorPath(lt, [
      { t: Math.max(0.2, dropAt - 0.3), x: 185, y: 185 },
      { t: dropAt, x: 205, y: 158, click: true, arc: -16 },
      { t: doneAt, x: 690, y: 158, arc: -26, linger: 0.4 },
    ]);

    const bottom = (ui.bottomCards || []).map((bc, i) => {
      const at = bc.at ?? 4.1 + i * 0.85;
      const on = lt >= at;
      const sc = on ? (0.92 + 0.08 * springPop(lt - at, 0.34)) : 0.97;
      return `<div class="nm-dg-bottom ${on ? 'is-lit' : ''}" style="transform:scale(${sc.toFixed(3)})">
        <div>
          <div class="nm-dg-bhead">
            <span>${escapeHtml(bc.title)}</span>
            ${bc.badge ? `<span class="nm-dg-badge ${bc.badge === 'WAJIB' ? 'is-req' : ''}">${escapeHtml(bc.badge)}</span>` : ''}
          </div>
          <div class="nm-dg-sub">${escapeHtml(bc.sub)}</div>
        </div>
        <div class="nm-dg-chk ${on ? 'is-on' : ''}">✓</div>
      </div>`;
    }).join('');

    return `<div class="nm-dg-wrap" style="position:relative;opacity:${winOp.toFixed(2)};transform:scale(${(0.94 + 0.06 * winPop).toFixed(3)})">
      <div class="nm-dg-row3">${sources}</div>
      <div class="nm-dg-dropbar ${isDone ? 'is-done' : ''}" style="${isDone ? shimmerStyle(t, 1.0) : ''}">
        <div class="nm-dg-dbl">
          <span class="nm-eq-bars">${eqBars}</span>
          <span>${escapeHtml(isDone ? (db.doneText || '✓ Audio VO Masuk!') : (db.idleText || 'Masukin File Suara...'))}</span>
        </div>
        ${showChip ? `<div class="nm-audio-chip" style="left:${chipX}px">♪ ${escapeHtml(db.fileName || 'vo.wav')}</div>` : ''}
        <div class="nm-dg-target ${showChip && flyP > 0.7 ? 'is-glow' : ''}">▲ Engine 3D</div>
      </div>
      <div class="nm-dg-row2">${bottom}</div>
      ${renderConfettiBurst(lt, doneAt, 760, 158, 14)}
      ${renderCursorLayer(cur, '#fde047')}
    </div>`;
  }

  // 7. RENDER DASHBOARD v2 (Typewriter Command + Live Frame Counter + Shimmer + Confetti!)
  _renderRenderDashboardWidget(ui, lt, t, winPop, winOp, fb) {
    const clickAt = ui.clickAt ?? 1.2;
    const syncAt = ui.syncAt ?? 2.4;
    const renderAt = ui.renderAt ?? 3.4;
    const doneAt = ui.doneAt ?? 4.8;

    const isBusy = lt >= clickAt && lt < doneAt;
    const isDone = lt >= doneAt;
    const tw = typewriterText(ui.commandLabel || '/ nevan-motion-3d --render', lt, 0.18, Math.max(0.5, clickAt - 0.45));

    let rx = 0;
    if (lt >= syncAt) rx = lerp(rx, -0.45, smootherstep((lt - syncAt) / 0.55));
    if (lt >= renderAt) rx = lerp(rx, 0.05, smootherstep((lt - renderAt) / 0.55));
    if (lt >= doneAt) rx = lerp(rx, 0.55, smootherstep((lt - doneAt) / 0.55));
    fb.lookX = rx;
    fb.lookY = 0.46;
    fb.sweepX = rx;
    fb.reactMood = isDone ? 'excited' : isBusy ? 'focused' : 'smile';

    const cur = evalCursorPath(lt, [
      { t: 0.35, x: 640, y: 315 },
      { t: clickAt, x: 465, y: 226, click: true, arc: -34, linger: 0.45 },
    ]);

    const btnHover = !isBusy && !isDone && cur.visible && Math.hypot(cur.x - 465, cur.y - 226) < 90;
    const press = Math.abs(lt - clickAt) < 0.14 ? 0.93 : btnHover ? 1.03 : 1.0;

    const syncDone = lt >= renderAt;
    const syncOn = lt >= syncAt;
    const renderOn = lt >= renderAt;
    const spinDeg = Math.round(lt * 420) % 360;
    const renProg = isDone ? 100 : renderOn ? Math.round(clamp((lt - renderAt) / Math.max(0.2, doneAt - renderAt), 0, 1) * 100) : 0;
    const fakeFrames = Math.round((renProg / 100) * 1715);
    const resPop = isDone ? springPop(lt - doneAt, 0.48, 11.5, 6.0) : 0;

    return `<div class="nm-mac-win" style="opacity:${winOp.toFixed(2)};transform:scale(${(0.92 + 0.08 * winPop).toFixed(3)})">
      ${macHeader(ui.windowTitle, ui.stepTag)}
      <div class="nm-sb-body">
        <div class="nm-sb-heading">⚡ Jalankan Skill</div>
        <div class="nm-sb-input ${tw.typing ? 'is-typing' : ''}">
          <span style="font-family:Consolas,monospace;color:#0f172a">${escapeHtml(tw.text)}${tw.caret ? '<i class="nm-caret">|</i>' : ''}</span>
          <span style="margin-left:auto;opacity:0.45">▾</span>
        </div>
        <div class="nm-sb-btn ${isDone ? 'is-saved' : isBusy ? 'is-busy' : btnHover ? 'is-hover' : ''}" style="transform:scale(${press});${isBusy || isDone ? shimmerStyle(t, 1.6) : ''}">
          ${isDone ? `✓ ${escapeHtml(ui.buttonDone || 'Render Selesai')}` : isBusy ? `${escapeHtml(ui.buttonBusy || 'Sedang Memproses...')} ${renProg > 0 ? renProg + '%' : ''}` : escapeHtml(ui.buttonIdle || '+ Generate & Render')}
        </div>
        <div class="nm-ren-pipe">
          <div class="nm-ren-step ${syncDone ? 'is-done' : syncOn ? 'is-on' : ''}">
            <div class="nm-ren-ico">${syncDone ? '✓' : '⇄'}</div>
            <div>Auto-Sync</div>
          </div>
          <div class="nm-flow-arrow ${syncDone ? 'is-lit' : ''}">→</div>
          <div class="nm-ren-step ${isDone ? 'is-done' : renderOn ? 'is-on' : ''}">
            <div class="nm-ren-ico" style="${renderOn && !isDone ? `transform:rotate(${spinDeg}deg)` : ''}">${isDone ? '✓' : '⚙'}</div>
            <div>${renderOn && !isDone ? `${fakeFrames} fr` : 'Render 60fps'}</div>
          </div>
          <div class="nm-flow-arrow ${isDone ? 'is-lit' : ''}">→</div>
          <div class="nm-ren-result ${isDone ? 'is-done' : ''}" style="transform:scale(${(isDone ? 0.78 + 0.22 * resPop : 0.94).toFixed(3)});${isDone ? shimmerStyle(t, 1.1) : ''}">
            <div class="nm-ren-thumb">${isDone ? '🎬' : '⋯'}</div>
            <div class="nm-ren-lbl">${escapeHtml(isDone ? (ui.resultLabel || 'VIDEO 3D JADI') : 'Menunggu...')}</div>
          </div>
        </div>
      </div>
      ${renderConfettiBurst(lt, doneAt, 760, 345, 18)}
      ${renderCursorLayer(cur, '#38bdf8')}
    </div>`;
  }

  // 8. CTA FLOATING CARD v2 (Kursor Klik CTA + Pulse Ring + Reaksi Melayang!)
  _renderCtaFloatingCard(ui, lt, t, fb) {
    const startAt = ui.at ?? 0.15;
    const dt = lt - startAt;
    if (dt < 0) return '';
    const p = springPop(dt, 0.48, 11.0, 6.4);
    const op = clamp(dt / 0.16, 0, 1);
    const floatY = Math.sin(t * 2.8) * 7;

    const clickAt = ui.clickAt ?? (startAt + 1.15);
    const clicked = lt >= clickAt;
    const cp = clicked ? smootherstep((lt - clickAt) / 0.55) : 0;
    fb.lookX = lerp(0.25, 0.04, cp);
    fb.lookY = lerp(0.34, 0.08, cp);
    fb.sweepX = lerp(0.25, 0.06, cp);
    fb.reactMood = clicked ? (lt - clickAt > 1.3 ? 'wink' : 'excited') : 'happy';
    const cur = evalCursorPath(lt, [
      { t: Math.max(startAt + 0.2, clickAt - 0.85), x: 760, y: 270 },
      { t: clickAt, x: 590, y: 174, click: true, arc: -26, linger: 1.8 },
    ]);
    const press = Math.abs(lt - clickAt) < 0.15 ? 0.92 : (clicked ? 1 + Math.sin((lt - clickAt) * 6) * 0.03 : 1);

    // Gelembung reaksi melayang naik setelah diklik!
    let bubbles = '';
    if (clicked) {
      const bDt = lt - clickAt;
      ['✨', '🚀', '🔥'].forEach((em, idx) => {
        const u = clamp((bDt - idx * 0.12) / 1.4, 0, 1);
        if (u > 0 && u < 1) {
          const bx = 480 + idx * 115 + Math.sin(u * 5 + idx) * 14;
          const by = 145 - easeOutCubic(u) * 95;
          const bop = Math.sin(u * Math.PI);
          bubbles += `<div style="position:absolute;left:${bx}px;top:${by.toFixed(1)}px;font-size:34px;opacity:${bop.toFixed(2)};pointer-events:none;z-index:54;">${em}</div>`;
        }
      });
    }

    return `<div class="nm-cta-wrap" style="position:relative;opacity:${op.toFixed(2)}">
      <div class="nm-cta-preview" style="transform:translateY(${floatY.toFixed(1)}px) rotate(${(-6 + Math.sin(t * 2) * 2).toFixed(1)}deg) scale(${(0.78 + 0.22 * p).toFixed(3)})">
        <div class="nm-cta-phead">${escapeHtml(ui.previewTitle || 'NEVAN 3D')}</div>
        <div class="nm-cta-pbox">🎬</div>
        <div class="nm-cta-psub">${escapeHtml(ui.previewSub || 'SIAP PAKAI')}</div>
      </div>
      <div class="nm-cta-card" style="transform:translateY(${(-floatY * 0.5).toFixed(1)}px) scale(${(0.80 + 0.20 * p).toFixed(3)})">
        <div class="nm-cta-q">${escapeHtml(ui.question || 'Mau Panduan Lengkapnya?')}</div>
        <div class="nm-cta-btn ${clicked ? 'is-clicked' : ''}" style="transform:scale(${press.toFixed(3)});${shimmerStyle(t, 1.1)}">💬 ${escapeHtml(ui.ctaText || 'Komen "MAU"')}</div>
      </div>
      ${bubbles}
      ${renderConfettiBurst(lt, clickAt, 590, 174, 16)}
      ${renderCursorLayer(cur, '#facc15')}
    </div>`;
  }

  // 9. WORKFLOW DIAGRAM v3.2 (Pipeline 4-Node Interaktif + Sinar SVG Mengalir + Kursor & Konfeti!)
  _renderWorkflowDiagram(ui, lt, t, winPop, winOp, fb) {
    const nodes = (ui.nodes || []).slice(0, 4);
    const doneAt = ui.doneAt ?? (nodes.length ? (nodes[nodes.length - 1].at ?? 3.6) + 0.8 : 4.2);
    const isDone = lt >= doneAt;

    const coords = [
      { x: 245, y: 175 },
      { x: 705, y: 175 },
      { x: 245, y: 345 },
      { x: 705, y: 345 },
    ];
    const wps = [];
    nodes.forEach((nd, i) => {
      const at = nd.at ?? (0.45 + i * 1.1);
      const pt = coords[i] || coords[0];
      if (i === 0) wps.push({ t: Math.max(0.08, at - 0.32), x: pt.x - 110, y: pt.y + 42 });
      wps.push({ t: at, x: pt.x, y: pt.y, click: true, arc: -26, linger: i === nodes.length - 1 ? 1.1 : 0.25 });
    });
    const cur = evalCursorPath(lt, wps);
    fb.lookX = cur.visible ? clamp((cur.x - 470) / 360, -0.7, 0.7) : 0.15;
    fb.lookY = 0.44;
    fb.sweepX = fb.lookX;

    const dashOff = Math.round(-(t * 48) % 24);
    const activeFlags = nodes.map((nd, i) => lt >= (nd.at ?? (0.45 + i * 1.1)));
    const p01 = activeFlags[1] ? 1 : activeFlags[0] ? clamp((lt - (nodes[0]?.at ?? 0.45)) / 0.8, 0, 0.7) : 0;
    const p12 = activeFlags[2] ? 1 : activeFlags[1] ? clamp((lt - (nodes[1]?.at ?? 1.55)) / 0.8, 0, 0.7) : 0;
    const p23 = activeFlags[3] ? 1 : activeFlags[2] ? clamp((lt - (nodes[2]?.at ?? 2.65)) / 0.8, 0, 0.7) : 0;

    const svgArrows = `<svg class="nm-wf-svg" viewBox="0 0 940 360" preserveAspectRatio="none">
      <defs>
        <linearGradient id="wfGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#10b981"/>
        </linearGradient>
      </defs>
      <!-- 0 -> 1 -->
      <path d="M 432 82 L 508 82" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round" fill="none"/>
      ${p01 > 0.02 ? `<path d="M 432 82 L 508 82" stroke="url(#wfGrad)" stroke-width="6" stroke-dasharray="10 8" stroke-dashoffset="${dashOff}" stroke-linecap="round" fill="none" opacity="${p01.toFixed(2)}"/>` : ''}
      <!-- 1 -> 2 (kurva S elegan) -->
      <path d="M 690 156 C 690 198, 250 162, 250 204" stroke="#cbd5e1" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      ${p12 > 0.02 ? `<path d="M 690 156 C 690 198, 250 162, 250 204" stroke="url(#wfGrad)" stroke-width="5.5" stroke-dasharray="12 10" stroke-dashoffset="${dashOff}" stroke-linecap="round" fill="none" opacity="${p12.toFixed(2)}"/>` : ''}
      <!-- 2 -> 3 -->
      <path d="M 432 276 L 508 276" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round" fill="none"/>
      ${p23 > 0.02 ? `<path d="M 432 276 L 508 276" stroke="url(#wfGrad)" stroke-width="6" stroke-dasharray="10 8" stroke-dashoffset="${dashOff}" stroke-linecap="round" fill="none" opacity="${p23.toFixed(2)}"/>` : ''}
    </svg>`;

    const nodeCards = nodes.map((nd, i) => {
      const at = nd.at ?? (0.45 + i * 1.1);
      const on = lt >= at;
      const fresh = on && (lt - at) < 1.25;
      const nextOn = i < nodes.length - 1 ? lt >= (nodes[i + 1].at ?? (at + 1.1)) : isDone;
      const sc = on ? (0.90 + 0.10 * springPop(lt - at, 0.38, 11.5, 6.4)) : 0.96;
      const cls = nextOn ? 'is-done' : fresh ? 'is-active' : on ? 'is-on' : '';
      return `<div class="nm-wf-node ${cls}" style="opacity:${on ? 1 : 0.45};transform:scale(${sc.toFixed(3)})">
        <div class="nm-wf-top">
          <div class="nm-wf-ico">${iconHtml(nd.icon || 'sparkle')}</div>
          <div class="nm-wf-num">${escapeHtml(nd.num || `0${i + 1}`)}</div>
          ${nd.badge ? `<span class="nm-wf-badge">${escapeHtml(nd.badge)}</span>` : ''}
        </div>
        <div class="nm-wf-title">${escapeHtml(nd.title)}</div>
        <div class="nm-wf-sub">${escapeHtml(nd.sub || '')}</div>
      </div>`;
    }).join('');

    let summaryHtml = '';
    if (ui.summaryText && isDone) {
      const sp = springPop(lt - doneAt, 0.42, 11.5, 6.2);
      summaryHtml = `<div class="nm-footer-banner" style="margin:14px 26px 22px;transform:scale(${(0.86 + 0.14 * sp).toFixed(3)});${shimmerStyle(t, 1.1)}">✓ ${escapeHtml(ui.summaryText)}</div>`;
    }

    return `<div class="nm-mac-win" style="opacity:${winOp.toFixed(2)};transform:scale(${(0.92 + 0.08 * winPop).toFixed(3)})">
      ${macHeader(ui.windowTitle || 'Alur Otomatis AI', ui.stepTag)}
      <div class="nm-wf-wrap">
        ${svgArrows}
        <div class="nm-wf-grid">${nodeCards}</div>
      </div>
      ${summaryHtml}
      ${renderConfettiBurst(lt, doneAt, 470, 390, 16)}
      ${renderCursorLayer(cur, '#38bdf8')}
    </div>`;
  }

  // 10. BENTO SHOWCASE v3.2 (Grid Bento Modern dengan Mini-Visualisasi Hidup + Kursor!)
  _renderBentoShowcase(ui, lt, t, speechEnergy, winPop, winOp, fb) {
    const tiles = ui.tiles || [];
    const dark = ui.dark !== false;
    const wps = [];
    tiles.forEach((tl, i) => {
      const at = tl.at ?? (0.35 + i * 0.95);
      const px = tl.wide ? 470 : (i % 2 === 0 ? 245 : 700);
      const py = tl.wide ? 115 : (i <= 1 ? 145 : 325);
      if (i === 0) wps.push({ t: Math.max(0.08, at - 0.3), x: px - 120, y: py + 45 });
      wps.push({ t: at, x: px, y: py, click: true, arc: -24, linger: i === tiles.length - 1 ? 1.0 : 0.25 });
    });
    const cur = evalCursorPath(lt, wps);
    fb.lookX = cur.visible ? clamp((cur.x - 470) / 360, -0.7, 0.7) : 0;
    fb.lookY = 0.42;
    fb.sweepX = fb.lookX;

    const tileHtml = tiles.map((tl, i) => {
      const at = tl.at ?? (0.35 + i * 0.95);
      const dt = lt - at;
      const on = dt >= 0;
      const fresh = on && dt < 1.35;
      const p = on ? springPop(dt, 0.40, 11.5, 6.4) : 0;
      const op = on ? clamp(dt / 0.16, 0, 1) : 0.26;
      const sc = on ? (0.86 + 0.14 * p) : 0.94;

      let vizHtml = '';
      if (tl.viz === 'wave') {
        const bars = Array.from({ length: 11 }, (_, bi) => {
          const h = Math.round(12 + (0.28 + speechEnergy * 0.72) * (12 + 24 * (0.5 + 0.5 * Math.sin(t * 7.2 + bi * 0.7))));
          return `<i style="width:7px;height:${h}px;border-radius:4px;background:linear-gradient(180deg,#38bdf8,#818cf8);display:inline-block;"></i>`;
        }).join('');
        vizHtml = `<div class="nm-bento-wave">${bars}</div>`;
      } else if (tl.viz === 'counter') {
        const target = Number(tl.target ?? 60);
        const curVal = on ? Math.round(easeOutCubic(clamp(dt / 0.85, 0, 1)) * target) : 0;
        vizHtml = `<div class="nm-bento-num">${curVal}${escapeHtml(tl.suffix || '')}</div>`;
      } else if (tl.viz === 'bars') {
        const vals = tl.bars || [92, 100, 86];
        vizHtml = `<div class="nm-bento-bars">${vals.map((v, bi) => {
          const w = on ? Math.round(easeOutCubic(clamp((dt - bi * 0.12) / 0.6, 0, 1)) * v) : 0;
          return `<div class="nm-bento-bar-track"><div class="nm-bento-bar-fill" style="width:${w}%"></div></div>`;
        }).join('')}</div>`;
      } else if (tl.viz === 'chips') {
        vizHtml = `<div class="nm-bento-chips">${(tl.chips || []).map((c, ci) => {
          const cOn = dt >= ci * 0.16;
          return `<span class="nm-bento-chip ${cOn ? 'is-on' : ''}">${escapeHtml(c)}</span>`;
        }).join('')}</div>`;
      } else {
        vizHtml = `<div class="nm-bento-check ${on ? 'is-on' : ''}">✓</div>`;
      }

      return `<div class="nm-bento-tile ${tl.wide ? 'is-wide' : ''} ${dark ? 'is-dark' : 'is-light'} ${fresh ? 'is-fresh' : on ? 'is-on' : ''}" style="opacity:${op.toFixed(2)};transform:scale(${sc.toFixed(3)});${fresh ? shimmerStyle(t, 1.2) : ''}">
        <div class="nm-bento-head">
          <div class="nm-bento-ico">${iconHtml(tl.icon || 'sparkle')}</div>
          <div>
            <div class="nm-bento-title">${escapeHtml(tl.title)}</div>
            <div class="nm-bento-sub">${escapeHtml(tl.sub || '')}</div>
          </div>
          ${tl.badge ? `<span class="nm-bento-badge">${escapeHtml(tl.badge)}</span>` : ''}
        </div>
        ${vizHtml}
      </div>`;
    }).join('');

    const hiAt = ui.highlightAt ?? 999;
    return `<div class="nm-bento-wrap" style="opacity:${winOp.toFixed(2)};transform:scale(${(0.94 + 0.06 * winPop).toFixed(3)})">
      <div class="nm-bento-grid">${tileHtml}</div>
      ${renderConfettiBurst(lt, hiAt, 470, 220, 16)}
      ${renderCursorLayer(cur, '#38bdf8')}
    </div>`;
  }

  // HEADLINE KINETIK (Khusus Mode Motion-Only — di atas Widget Utama / Tablet 3D)
  _renderHeadline(scene, lt, t, winOp) {
    const hl = scene?.headline;
    if (!hl) return '';
    const isDarkEnv = hl.dark ?? (scene.env === 'nightCoding' || scene.env === 'nightCity');
    const p1 = springPop(Math.max(0, lt - 0.06), 0.40, 11.0, 6.6);
    const p2 = springPop(Math.max(0, lt - 0.22), 0.42, 11.0, 6.4);
    const op = clamp((lt - 0.04) / 0.22, 0, 1) * winOp;
    const ty = lerp(24, 0, easeOutCubic(clamp(lt / 0.36, 0, 1)));

    return `<div class="nm-mo-headline ${isDarkEnv ? 'is-dark' : 'is-light'}" style="opacity:${op.toFixed(2)};transform:translateY(${ty.toFixed(1)}px) scale(${(0.92 + 0.08 * p1).toFixed(3)})">
      ${hl.eyebrow ? `<div class="nm-mo-eyebrow">${escapeHtml(hl.eyebrow)}</div>` : ''}
      <div class="nm-mo-title">
        <span>${escapeHtml(hl.title || '')}</span>
        ${hl.accent ? ` <span class="nm-mo-accent" style="transform:scale(${(0.88 + 0.12 * p2).toFixed(3)});${shimmerStyle(t, 0.9)}">${escapeHtml(hl.accent)}</span>` : ''}
      </div>
      ${hl.sub ? `<div class="nm-mo-sub">${escapeHtml(hl.sub)}</div>` : ''}
    </div>`;
  }

  // EXPLAINER SUB-CARDS (Khusus Mode Motion-Only — di bawah Widget Utama / Tablet 3D)
  _renderHighlights(scene, lt, t, speechEnergy, winOp) {
    const list = scene?.highlights;
    if (!Array.isArray(list) || !list.length) return '';
    const isDarkEnv = scene.env === 'nightCoding' || scene.env === 'nightCity';
    const cols = Math.min(3, list.length);

    const cards = list.map((it, idx) => {
      const at = it.at ?? (0.5 + idx * 0.75);
      const dt = lt - at;
      const on = dt >= 0;
      const fresh = on && dt < 1.8;
      const p = on ? springPop(dt, 0.38, 11.5, 6.4) : 0;
      const op = on ? clamp(dt / 0.16, 0, 1) * winOp : 0;
      const ty = on ? lerp(22, 0, easeOutCubic(clamp(dt / 0.28, 0, 1))) : 22;
      const pulse = fresh ? 1 + Math.sin(t * 5.2) * 0.015 : 1;

      return `<div class="nm-mo-hl-card ${isDarkEnv ? 'is-dark' : 'is-light'} ${fresh ? 'is-fresh' : ''}" style="opacity:${op.toFixed(2)};transform:translateY(${ty.toFixed(1)}px) scale(${((0.88 + 0.12 * p) * pulse).toFixed(3)})">
        <div class="nm-mo-hl-ico">${iconHtml(it.icon || 'sparkle')}</div>
        <div class="nm-mo-hl-txt">
          <div class="nm-mo-hl-title">${escapeHtml(it.title || '')}</div>
          <div class="nm-mo-hl-sub">${escapeHtml(it.sub || '')}</div>
        </div>
      </div>`;
    }).join('');

    return `<div class="nm-mo-highlights" style="grid-template-columns:repeat(${cols}, 1fr)">${cards}</div>`;
  }

  // LIVE STEP PROGRESS TRACK (Khusus Mode Motion-Only — Peta Progres Tutorial)
  _renderStepTrack(scene, lt, winOp) {
    const tr = scene?.stepTrack;
    if (!tr || !Array.isArray(tr.labels) || !tr.labels.length) return '';
    const isDarkEnv = scene.env === 'nightCoding' || scene.env === 'nightCity';
    const cur = clamp(Number(tr.current || 1), 1, tr.labels.length);
    const total = tr.labels.length;
    const prevFrac = Math.max(0, (cur - 2) / Math.max(1, total - 1));
    const goalFrac = (cur - 1) / Math.max(1, total - 1);
    const fillPct = Math.round(lerp(prevFrac, goalFrac, easeOutCubic(clamp((lt - 0.15) / 0.65, 0, 1))) * 100);

    const steps = tr.labels.map((lbl, idx) => {
      const n = idx + 1;
      const st = n < cur ? 'is-done' : n === cur ? 'is-now' : '';
      return `<div class="nm-tr-step ${st}">
        <span class="nm-tr-dot">${n < cur ? '✓' : n}</span>
        <span class="nm-tr-lbl">${escapeHtml(lbl)}</span>
      </div>`;
    }).join('');

    return `<div class="nm-mo-track ${isDarkEnv ? 'is-dark' : 'is-light'}" style="opacity:${winOp.toFixed(2)}">
      <div class="nm-tr-line"><div class="nm-tr-fill" style="width:${fillPct}%"></div></div>
      <div class="nm-tr-steps">${steps}</div>
    </div>`;
  }

  // CAPTION KARAOKE v2 (Spring-Pop per Kata Aktif!)
  _updateCaption(t) {
    if (this.cfg.caption?.enabled === false) {
      if (this._lastCapHtml !== '') {
        this.elCaption.innerHTML = '';
        this._lastCapHtml = '';
      }
      return;
    }
    const grp = this.captionGroups.find(g => t >= g.start - 0.08 && t <= g.end + 0.22);
    if (!grp) {
      if (this._lastCapHtml !== '') {
        this.elCaption.innerHTML = '';
        this._lastCapHtml = '';
      }
      return;
    }
    const grpPop = springPop(t - (grp.start - 0.08), 0.26, 12, 7.2);
    const hiCol = this.cfg.caption?.highlightColor || '#fde047';
    const spans = grp.words.map((w) => {
      const active = t >= w.st - 0.04 && t <= w.en + 0.06;
      if (!active) return `<span class="nm-cap-word">${escapeHtml(w.tok)}</span>`;
      const wp = springPop(t - (w.st - 0.04), 0.20, 13.5, 6.8);
      const ty = (-4 * clamp(wp, 0, 1.15)).toFixed(1);
      const sc = (0.96 + 0.11 * wp).toFixed(3);
      return `<span class="nm-cap-word is-active" style="background:${escapeHtml(hiCol)};transform:translateY(${ty}px) scale(${sc})">${escapeHtml(w.tok)}</span>`;
    }).join(' ');
    const capHtml = `<div class="nm-cap-pill" style="transform:scale(${(0.92 + 0.08 * grpPop).toFixed(3)})">${spans}</div>`;
    if (capHtml !== this._lastCapHtml) {
      this.elCaption.innerHTML = capHtml;
      this._lastCapHtml = capHtml;
    }
  }
}
