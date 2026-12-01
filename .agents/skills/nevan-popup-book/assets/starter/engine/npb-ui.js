/* ============================================================================
   NEVAN POP-UP BOOK 3D v1.0 — engine/npb-ui.js
   Overlay HUD Dokumenter Sinematik:
     - Badge Bab Pojok Kiri Atas (gelap transparan + garis aksen merah tegas)
     - Subtitle Karaoke Dokumenter Bawah (teks putih hangat + sorot emas per kata)
     - Watermark kreator opsional super halus di pojok kanan atas
   ============================================================================ */
import { clamp, lerp, easeOutCubic } from './npb-core.js';

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildSubtitleGroups(words, isPortrait = false) {
  const maxWords = isPortrait ? 5 : 9;
  const maxChars = isPortrait ? 32 : 56;
  const groups = [];
  if (!Array.isArray(words) || !words.length) return groups;

  let cur = [];
  let len = 0;
  for (let i = 0; i < words.length; i++) {
    const [rawTok, rawSt, rawEn] = words[i];
    const tok = String(rawTok || '').replace(/^\uFEFF/, '');
    const st = Number(rawSt || 0);
    const en = Number(rawEn || st + 0.15);
    const prevEnd = cur.length ? cur[cur.length - 1].en : st;
    const bigPause = cur.length > 0 && (st - prevEnd > 0.55);
    const endPunct = cur.length > 0 && /[.!?]$/.test(cur[cur.length - 1].tok);

    if (cur.length > 0 && (cur.length >= maxWords || len + tok.length > maxChars || bigPause || endPunct)) {
      groups.push({ start: cur[0].st, end: cur[cur.length - 1].en, words: cur });
      cur = [];
      len = 0;
    }
    cur.push({ tok, st, en });
    len += tok.length + 1;
  }
  if (cur.length) groups.push({ start: cur[0].st, end: cur[cur.length - 1].en, words: cur });
  return groups;
}

export class PopUpBookUI {
  constructor(cfg = {}, words = [], isPortrait = false) {
    this.cfg = cfg;
    this.groups = buildSubtitleGroups(words, isPortrait);
    this.elChapter = document.getElementById('npb-chapter');
    this.elBrand = document.getElementById('npb-brand');
    this.elSub = document.getElementById('npb-subtitle');
    this._lastChapter = '';
    this._lastSub = '';

    const handle = cfg.brand?.handle || '';
    if (this.elBrand && handle && cfg.brand?.showWatermark !== false) {
      this.elBrand.innerHTML = `<div class="npb-wm">${escapeHtml(handle)}</div>`;
    }
  }

  update(t, page, turnState) {
    this._updateChapter(t, page, turnState);
    this._updateSubtitle(t);
  }

  _updateChapter(t, page, turnState) {
    if (!this.elChapter) return;
    const label = page?.chapter || '';
    if (!label) {
      this.elChapter.style.opacity = '0';
      return;
    }
    const lt = Math.max(0, t - Number(page.start || 0));
    const enter = easeOutCubic(clamp((lt - 0.18) / 0.42, 0, 1));
    const flipHide = turnState.active && turnState.flipP > 0.08 && turnState.flipP < 0.90 ? 0 : 1;
    const op = enter * flipHide;
    const accent = page.chapterColor || this.cfg.accentColor || '#dc2626';

    this.elChapter.style.opacity = op.toFixed(3);
    this.elChapter.style.transform = `translateX(${lerp(-18, 0, enter).toFixed(1)}px)`;

    const h = `<div class="npb-chap-pill"><span class="npb-chap-bar" style="background:${escapeHtml(accent)}"></span><span>${escapeHtml(label)}</span></div>`;
    if (h !== this._lastChapter) {
      this.elChapter.innerHTML = h;
      this._lastChapter = h;
    }
  }

  _updateSubtitle(t) {
    if (!this.elSub) return;
    if (this.cfg.caption?.enabled === false) {
      this.elSub.innerHTML = '';
      return;
    }
    const grp = this.groups.find((g) => t >= g.start - 0.08 && t <= g.end + 0.24);
    if (!grp) {
      if (this._lastSub !== '') {
        this.elSub.innerHTML = '';
        this._lastSub = '';
      }
      return;
    }
    const hiCol = this.cfg.caption?.highlightColor || '#f4c95d';
    const spans = grp.words.map((w) => {
      const active = t >= w.st - 0.04 && t <= w.en + 0.08;
      return active
        ? `<span class="npb-w is-on" style="color:${escapeHtml(hiCol)}">${escapeHtml(w.tok)}</span>`
        : `<span class="npb-w">${escapeHtml(w.tok)}</span>`;
    }).join(' ');

    const html = `<div class="npb-sub-line">${spans}</div>`;
    if (html !== this._lastSub) {
      this.elSub.innerHTML = html;
      this._lastSub = html;
    }
  }
}
