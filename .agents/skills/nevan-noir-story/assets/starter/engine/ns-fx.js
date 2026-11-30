/* ============================================================================
   NEVAN NOIR STORY 2.5D v1.0 — engine/ns-fx.js
   Engine Render 2.5D Deterministik 60fps:
     - Ken Burns zoom/pan halus + 4 transisi atmosfer (crossfade, mistWipe, lampFlicker, darkZoom)
     - Pemuat otomatis ilustrasi AI eksternal (`scene.image`) ATAU komik prosedural (`ns-art.js`)
     - Karakter foreground berartikulasi halus / PNG transparan dengan aura mistis
     - Kabut malam mengalir, kedip cahaya lampu minyak, kunang-kunang, asap dupa,
       dan siluet rumput bergoyang pelan di tepi bawah!
   ============================================================================ */
import { clamp, lerp, smoothstep, easeOutCubic, mulberry32 } from './ns-core.js';
import { renderProceduralScene, drawNoirCharacter } from './ns-art.js';

function loadImg(url) {
  return new Promise((resolve) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null);
    im.src = url;
  });
}

// Koordinat titik cahaya lampu minyak bawaan untuk tiap adegan prosedural (rasio 0..1)
const DEFAULT_LIGHTS = {
  bedroomMoonlight: [{ x: 0.33, y: 0.57, r: 0.24 }],
  villageNight:     [{ x: 0.39, y: 0.54, r: 0.20 }],
  bambooCorridor:   [{ x: 0.21, y: 0.45, r: 0.26 }, { x: 0.79, y: 0.45, r: 0.24 }],
  banyanShrine:     [{ x: 0.54, y: 0.58, r: 0.28 }],
  dimTableDeal:     [{ x: 0.80, y: 0.70, r: 0.30 }],
  lockedDoorChest:  [{ x: 0.64, y: 0.41, r: 0.26 }],
  vanityMirrorCrab: [{ x: 0.85, y: 0.52, r: 0.34 }],
  floorMirrorCoins: [],
};

export class NoirStageRenderer {
  constructor(canvas, W, H, scenes = []) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = W;
    this.H = H;
    this.scenes = scenes;
    this.sceneCanvases = [];
    this.charImages = new Map();

    // Pre-generate data deterministik untuk kunang-kunang, kabut, & rumput tepi bawah
    const rnd = mulberry32(4409);
    this.fireflies = Array.from({ length: 28 }, () => ({
      x: rnd(),
      y: 0.24 + rnd() * 0.62,
      r: 2.5 + rnd() * 4.5,
      ph: rnd() * Math.PI * 2,
      spd: 0.45 + rnd() * 0.75,
    }));
    this.fogPuffs = Array.from({ length: 14 }, (_, i) => ({
      x0: (i / 14) * 1.4 - 0.2,
      y: 0.48 + rnd() * 0.38,
      rx: 0.28 + rnd() * 0.22,
      ry: 0.08 + rnd() * 0.07,
      spd: 0.018 + rnd() * 0.024,
      dir: i % 2 === 0 ? 1 : -1,
      alpha: 0.06 + rnd() * 0.06,
    }));
    this.grassBlades = Array.from({ length: 42 }, (_, i) => ({
      x: (i / 41) * W + (rnd() - 0.5) * 26,
      h: 65 + rnd() * 115,
      w: 10 + rnd() * 14,
      lean: (rnd() - 0.5) * 48,
      ph: rnd() * Math.PI * 2,
    }));
  }

  async init() {
    for (let i = 0; i < this.scenes.length; i++) {
      const sc = this.scenes[i];
      let src = null;
      if (sc.image) {
        src = await loadImg(sc.image);
      }
      if (!src) {
        src = renderProceduralScene(sc.scene || 'bedroomMoonlight', this.W, this.H);
      }
      this.sceneCanvases.push(src);

      if (sc.characterImage && !this.charImages.has(sc.characterImage)) {
        const cim = await loadImg(sc.characterImage);
        if (cim) this.charImages.set(sc.characterImage, cim);
      }
    }
  }

  _drawSceneLayer(idx, t, localT, alpha = 1.0, extraScale = 1.0) {
    const sc = this.scenes[idx];
    const img = this.sceneCanvases[idx];
    if (!sc || !img || alpha <= 0.005) return;

    const ctx = this.ctx;
    const W = this.W;
    const H = this.H;
    const dur = Math.max(0.2, Number(sc.end || 5) - Number(sc.start || 0));
    const frac = clamp(localT / dur, 0, 1);

    // 1. Ken Burns kamera halus + sedikit goyangan handheld mistis
    const zFrom = sc.zoomFrom ?? 1.02;
    const zTo = sc.zoomTo ?? 1.11;
    const scale = lerp(zFrom, zTo, frac) * extraScale;
    const panX = lerp(sc.panXFrom ?? -10, sc.panXTo ?? 10, frac) + Math.sin(t * 0.55) * 5;
    const panY = lerp(sc.panYFrom ?? 6, sc.panYTo ?? -10, frac) + Math.cos(t * 0.45) * 4;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W * 0.5 + panX, H * 0.5 + panY);
    ctx.scale(scale, scale);

    // Cover fit (mendukung gambar AI eksternal rasio apapun!)
    const iw = img.width || W;
    const ih = img.height || H;
    const cover = Math.max(W / iw, H / ih);
    const dw = iw * cover;
    const dh = ih * cover;
    ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);

    // 2. Efek kedip cahaya lampu minyak hangat (warm flicker glow)
    const lights = Array.isArray(sc.lights) ? sc.lights : (DEFAULT_LIGHTS[sc.scene] || []);
    lights.forEach((L, li) => {
      const flick = 0.78 + 0.22 * Math.sin(t * 6.8 + li * 2.3) * Math.cos(t * 11.4 + li);
      const lx = (L.x - 0.5) * W;
      const ly = (L.y - 0.5) * H;
      const rad = (L.r || 0.24) * W * (0.94 + 0.08 * flick);
      const gr = ctx.createRadialGradient(lx, ly, 4, lx, ly, rad);
      gr.addColorStop(0, `rgba(255, 226, 132, ${(0.34 * flick).toFixed(3)})`);
      gr.addColorStop(0.45, `rgba(245, 165, 58, ${(0.15 * flick).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(245, 140, 35, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(lx, ly, rad, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // 3. Asap dupa mengepul (khusus banyanShrine atau `sc.incense`)
    const inc = sc.incense || (sc.scene === 'banyanShrine' ? { x: 0.44, y: 0.56 } : null);
    if (inc) {
      const ix = (inc.x - 0.5) * W;
      const iy = (inc.y - 0.5) * H;
      ctx.save();
      for (let s = 0; s < 7; s++) {
        const phase = ((t * 0.35 + s / 7) % 1);
        const sy = iy - phase * 230;
        const sx = ix + Math.sin(phase * 6.5 + s) * (18 + phase * 32);
        const sr = 12 + phase * 42;
        const sop = Math.sin(phase * Math.PI) * 0.24;
        const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
        sg.addColorStop(0, `rgba(210, 224, 232, ${sop.toFixed(3)})`);
        sg.addColorStop(1, 'rgba(210, 224, 232, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();

    // 4. Karakter Foreground 2.5D (melayang/menyusup halus di depan latar!)
    if (sc.character || sc.characterImage) {
      const charAt = Number(sc.characterAt ?? 0.20);
      const cDt = localT - charAt;
      if (cDt >= 0) {
        const enter = easeOutCubic(clamp(cDt / 0.65, 0, 1));
        const cx = W * (sc.characterX ?? 0.50);
        const cy = H * (sc.characterY ?? 0.54) + lerp(42, 0, enter);
        const creepScale = lerp(sc.characterScaleFrom ?? 1.05, sc.characterScaleTo ?? 1.24, frac);

        ctx.save();
        ctx.globalAlpha = alpha * enter;
        if (sc.characterImage && this.charImages.has(sc.characterImage)) {
          const cim = this.charImages.get(sc.characterImage);
          const ch = H * 0.42 * creepScale;
          const cw = ch * (cim.width / Math.max(1, cim.height));
          const breatheY = Math.sin(t * 2.3) * 8;
          ctx.drawImage(cim, cx - cw * 0.5, cy - ch * 0.5 + breatheY, cw, ch);
        } else {
          drawNoirCharacter(ctx, sc.character, cx, cy, creepScale * (W / 1080) * 1.35, t, sc.characterOpts || {});
        }
        ctx.restore();
      }
    }
  }

  _drawAtmosphere(t, scene, trans) {
    const ctx = this.ctx;
    const W = this.W;
    const H = this.H;

    // 1. Kabut malam mengalir lembut (rolling mist)
    const fogIntensity = scene?.fog ?? 0.85;
    if (fogIntensity > 0) {
      ctx.save();
      this.fogPuffs.forEach((f) => {
        const px = (((f.x0 + t * f.spd * f.dir) % 1.5) + 1.5) % 1.5 - 0.25;
        const cx = px * W;
        const cy = f.y * H;
        const rx = f.rx * W;
        const ry = f.ry * H;
        const gr = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
        gr.addColorStop(0, `rgba(180, 205, 220, ${(f.alpha * fogIntensity).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(180, 205, 220, 0)');
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / rx);
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      ctx.restore();
    }

    // 2. Kunang-kunang / partikel debu emas melayang
    if (scene?.fireflies !== false) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      this.fireflies.forEach((fl) => {
        const fx = (fl.x + Math.sin(t * fl.spd + fl.ph) * 0.035) * W;
        const fy = (fl.y + Math.cos(t * fl.spd * 0.85 + fl.ph) * 0.025) * H;
        const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2.8 + fl.ph * 2));
        const g = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, fl.r * 3.5);
        g.addColorStop(0, `rgba(254, 240, 138, ${(0.85 * pulse).toFixed(2)})`);
        g.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(fx, fy, fl.r * 3.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // 3. Siluet rumput gelap bergoyang pelan di tepi bawah layar (ciri khas referensi!)
    ctx.save();
    ctx.fillStyle = '#070b0f';
    this.grassBlades.forEach((b) => {
      const sway = Math.sin(t * 1.6 + b.ph) * 14;
      ctx.beginPath();
      ctx.moveTo(b.x - b.w * 0.5, H + 8);
      ctx.quadraticCurveTo(b.x + (b.lean + sway) * 0.45, H - b.h * 0.55, b.x + b.lean + sway, H - b.h);
      ctx.quadraticCurveTo(b.x + (b.lean + sway) * 0.55 + b.w * 0.4, H - b.h * 0.45, b.x + b.w * 0.5, H + 8);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // 4. Vinyet gelap sinematik + gradient atas agar header kiri atas selalu terbaca super tajam!
    const topGrad = ctx.createLinearGradient(0, 0, 0, H * 0.30);
    topGrad.addColorStop(0, 'rgba(6, 9, 13, 0.92)');
    topGrad.addColorStop(0.55, 'rgba(6, 9, 13, 0.45)');
    topGrad.addColorStop(1, 'rgba(6, 9, 13, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, H * 0.30);

    const botGrad = ctx.createLinearGradient(0, H * 0.72, 0, H);
    botGrad.addColorStop(0, 'rgba(6, 9, 13, 0)');
    botGrad.addColorStop(1, 'rgba(6, 9, 13, 0.85)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, H * 0.72, W, H * 0.28);

    // Efek transisi tambahan (mistWipe atau lampFlicker)
    if (trans.prevIdx >= 0 && trans.blend < 1) {
      const mid = Math.sin(trans.blend * Math.PI);
      if (trans.type === 'mistWipe') {
        ctx.fillStyle = `rgba(186, 208, 222, ${(mid * 0.42).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      } else if (trans.type === 'lampFlicker') {
        const blink = Math.abs(Math.sin(trans.blend * Math.PI * 4));
        ctx.fillStyle = `rgba(4, 6, 10, ${(mid * (0.55 + 0.35 * blink)).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
  }

  render(t, trans) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    ctx.fillStyle = '#070b0f';
    ctx.fillRect(0, 0, this.W, this.H);

    if (trans.prevIdx >= 0 && trans.blend < 1) {
      const prevSc = this.scenes[trans.prevIdx];
      const prevLocal = Math.max(0, t - Number(prevSc?.start || 0));
      const zoomOut = trans.type === 'darkZoom' ? lerp(1.0, 1.12, trans.blend) : 1.0;
      this._drawSceneLayer(trans.prevIdx, t, prevLocal, 1.0, zoomOut);
      const zoomIn = trans.type === 'darkZoom' ? lerp(1.12, 1.0, trans.blend) : 1.0;
      this._drawSceneLayer(trans.curIdx, t, trans.localT, trans.blend, zoomIn);
    } else {
      this._drawSceneLayer(trans.curIdx, t, trans.localT, 1.0, 1.0);
    }

    this._drawAtmosphere(t, trans.scene, trans);
  }
}
