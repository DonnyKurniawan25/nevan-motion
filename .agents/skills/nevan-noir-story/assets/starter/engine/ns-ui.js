/* ============================================================================
   NEVAN NOIR STORY 2.5D v1.0 — engine/ns-ui.js
   Tipografi Khas Dark Folklore / Mystery Motion Comic:
     - Header 3-Baris Pojok Kiri Atas (Eyebrow abu + Judul putih tebal + Subjudul emas)
       yang berganti dinamis tiap micro-beat cerita (`beats[]`)!
     - Caption Tengah-Bawah ALL-CAPS Tebal Ber-Outline Hitam dengan sorot kata kunci emas!
   ============================================================================ */
import { clamp, lerp, easeOutCubic, springPop, evaluateActiveBeat } from './ns-core.js';

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildNoirCaptionGroups(words, maxWords = 2) {
  const groups = [];
  if (!Array.isArray(words) || !words.length) return groups;

  let cur = [];
  let chars = 0;
  for (let i = 0; i < words.length; i++) {
    const [rawTok, rawSt, rawEn] = words[i];
    const tok = String(rawTok || '').replace(/^\uFEFF/, '').replace(/[,.;:]+$/, '');
    if (!tok) continue;
    const st = Number(rawSt || 0);
    const en = Number(rawEn || st + 0.16);
    const prevEnd = cur.length ? cur[cur.length - 1].en : st;
    const bigPause = cur.length > 0 && (st - prevEnd > 0.42);
    const endPunct = cur.length > 0 && /[.!?]$/.test(String(words[i - 1]?.[0] || ''));

    if (cur.length > 0 && (cur.length >= maxWords || chars + tok.length > 16 || bigPause || endPunct)) {
      groups.push({ start: cur[0].st, end: cur[cur.length - 1].en, words: cur });
      cur = [];
      chars = 0;
    }
    cur.push({ tok, st, en });
    chars += tok.length + 1;
  }
  if (cur.length) groups.push({ start: cur[0].st, end: cur[cur.length - 1].en, words: cur });
  return groups;
}

export class NoirOverlayUI {
  constructor(cfg = {}, words = [], highlightKeywords = []) {
    this.cfg = cfg;
    this.groups = buildNoirCaptionGroups(words, cfg.caption?.maxWordsPerGroup || 2);
    this.hiSet = new Set((highlightKeywords || []).map((w) => String(w).toLowerCase()));

    this.elHeader = document.getElementById('ns-header');
    this.elBrand = document.getElementById('ns-brand');
    this.elCap = document.getElementById('ns-caption');
    this._lastBeatHtml = '';
    this._lastCapHtml = '';

    const handle = cfg.brand?.handle || '';
    if (this.elBrand && handle && cfg.brand?.showWatermark !== false) {
      this.elBrand.innerHTML = `<div class="ns-wm">${escapeHtml(handle)}</div>`;
    }
  }

  update(t, trans) {
    this._updateHeader(trans);
    this._updateCaption(t);
  }

  _updateHeader(trans) {
    if (!this.elHeader) return;
    const beat = evaluateActiveBeat(trans.scene, trans.localT);
    if (!beat) {
      this.elHeader.style.opacity = '0';
      return;
    }
    const enter = easeOutCubic(clamp(beat.dt / 0.36, 0, 1));
    const ty = lerp(-14, 0, enter);
    this.elHeader.style.opacity = enter.toFixed(3);
    this.elHeader.style.transform = `translateY(${ty.toFixed(1)}px)`;

    const h = `
      ${beat.eyebrow ? `<div class="ns-eyebrow">${escapeHtml(beat.eyebrow)}</div>` : ''}
      <div class="ns-title">${escapeHtml(beat.title)}</div>
      ${beat.sub ? `<div class="ns-sub">${escapeHtml(beat.sub)}</div>` : ''}
    `;
    if (h !== this._lastBeatHtml) {
      this.elHeader.innerHTML = h;
      this._lastBeatHtml = h;
    }
  }

  _updateCaption(t) {
    if (!this.elCap) return;
    if (this.cfg.caption?.enabled === false) {
      this.elCap.innerHTML = '';
      return;
    }
    const grp = this.groups.find((g) => t >= g.start - 0.06 && t <= g.end + 0.18);
    if (!grp) {
      if (this._lastCapHtml !== '') {
        this.elCap.innerHTML = '';
        this._lastCapHtml = '';
      }
      return;
    }

    const dt = Math.max(0, t - (grp.start - 0.06));
    const pop = springPop(dt, 0.24, 13.0, 7.0);
    const sc = (0.86 + 0.14 * pop).toFixed(3);

    const text = grp.words.map((w) => w.tok).join(' ').toUpperCase();
    // Sorot emas otomatis bila salah satu kata ada di highlightKeywords ATAU setiap frasa ke-3!
    const grpIdx = this.groups.indexOf(grp);
    const hasKeyword = grp.words.some((w) => this.hiSet.has(w.tok.toLowerCase()));
    const isGold = hasKeyword || (this.hiSet.size === 0 && grpIdx % 3 === 1);
    const col = isGold ? (this.cfg.caption?.highlightColor || '#facc15') : '#ffffff';

    const html = `<div class="ns-cap-text" style="color:${escapeHtml(col)};transform:scale(${sc})">${escapeHtml(text)}</div>`;
    if (html !== this._lastCapHtml) {
      this.elCap.innerHTML = html;
      this._lastCapHtml = html;
    }
  }
}
