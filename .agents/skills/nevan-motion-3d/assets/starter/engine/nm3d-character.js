/* ============================================================================
   NEVAN MOTION 3D v3.0 — engine/nm3d-character.js
   Rig Hierarkis 3D Chibi Penuh (Pixar/Disney Clear-Silhouette & Contrapposto):
     - Hierarki penuh: Pelvis/Pinggul -> Tulang Punggung/Dada -> Leher/Kepala
     - Kaki 2-Sendi (Paha + Lutut Menekuk + Betis + Sepatu) untuk jalan luwes alami!
     - Lengan 2-Sendi Berkontras (strip lengan + manset putih agar siluet 100% terbaca!)
     - Gestur presenter luas & santai (tangan bergantian membuka lebar, bebas kaku!)
     - Wajah Muda Parametrik (morphing halus antar 8 ekspresi, mata bintang, wink, alis lentur)
     - 100% C2-Continuous (smootherstep + B-Spline) — nol getaran, nol patah!
   ============================================================================ */
import * as THREE from '/vendor/three/build/three.module.min.js';
import {
  createRoundedBoxGeometry,
  toyMat,
  clamp,
  lerp,
  smootherstep,
  getSmoothSpeech,
  getSpeakingPresence,
} from './nm3d-core.js';

/**
 * 16 Pose Bersiluet Jelas & Luas (VERIFIED Three.js Right-Hand Euler XYZ!):
 * Pada lengan menggantung ke bawah (0,-1,0):
 * - lSh[2] NEGATIF (-0.3..-2.5) mengangkat lengan KIRI ke LUAR/ATAS (-X)
 * - rSh[2] POSITIF (+0.3..+2.5) mengangkat lengan KANAN ke LUAR/ATAS (+X)
 * - lSh[0]/rSh[0] NEGATIF mengayun ke DEPAN (+Z); lEl[0]/rEl[0] NEGATIF menekuk siku ke depan!
 */
const POSES = {
  idle: {
    lSh: [-0.08, 0.08, -0.22], lEl: [-0.36, 0, 0.08], lWr: [0, 0, -0.05],
    rSh: [-0.08, -0.08, 0.22], rEl: [-0.36, 0, -0.08], rWr: [0, 0, 0.05],
    spine: [0.02, 0, 0], hip: [0, 0, 0], head: [0, 0, 0.02], gaze: [0, 0],
    bodyY: 0, phone: false, trackSweep: 0.30,
  },
  explain: {
    // Kedua lengan terbuka lebar ke samping-depan seperti host YouTube ekspresif!
    lSh: [-0.55, 0.38, -0.64], lEl: [-0.82, 0, 0.16], lWr: [-0.18, 0, -0.18],
    rSh: [-0.62, -0.38, 0.68], rEl: [-0.86, 0, -0.16], rWr: [-0.20, 0, 0.18],
    spine: [0.06, 0.05, 0.03], hip: [-0.04, -0.05, -0.03], head: [-0.03, 0.05, 0.06], gaze: [0, 0.08],
    bodyY: 0.01, phone: false, trackSweep: 0.50,
  },
  typing: {
    lSh: [-0.82, 0.14, 0.12], lEl: [-0.78, 0, 0.06], lWr: [-0.12, 0, 0],
    rSh: [-0.82, -0.14, -0.12], rEl: [-0.78, 0, -0.06], rWr: [-0.12, 0, 0],
    spine: [0.10, 0, 0], hip: [0, 0, 0], head: [0.09, 0, 0], gaze: [0, -0.15],
    bodyY: -0.04, phone: false, trackSweep: 0.15,
  },
  welcome: {
    // Tangan terbuka lebar ramah ke kedua sisi!
    lSh: [-0.34, 0.32, -1.08], lEl: [-0.46, 0, 0.12], lWr: [-0.16, 0, -0.22],
    rSh: [-0.34, -0.32, 1.08], rEl: [-0.46, 0, -0.12], rWr: [-0.16, 0, 0.22],
    spine: [-0.04, 0, 0.02], hip: [0, 0, -0.02], head: [-0.05, 0, 0.04], gaze: [0, 0.08],
    bodyY: 0.03, phone: false, trackSweep: 0.35,
  },
  taDa: {
    // Kedua lengan mekar tinggi membentuk huruf V ceria (silhouette 100% lepas dari badan!)
    lSh: [-0.38, 0.25, -2.18], lEl: [-0.38, 0, 0.18], lWr: [-0.20, 0, -0.18],
    rSh: [-0.38, -0.25, 2.18], rEl: [-0.38, 0, -0.18], rWr: [-0.20, 0, 0.18],
    spine: [-0.08, 0, 0], hip: [0, 0, 0], head: [-0.08, 0, 0.05], gaze: [0, 0.22],
    bodyY: 0.05, phone: false, trackSweep: 0.45,
  },
  pointUp: {
    // Lengan kanan tinggi menunjuk ke kartu UI di atas, tangan kiri rileks terbuka!
    lSh: [-0.24, 0.18, -0.44], lEl: [-0.62, 0, 0.14], lWr: [-0.10, 0, -0.08],
    rSh: [-0.38, -0.18, 2.38], rEl: [-0.36, 0, -0.16], rWr: [-0.22, 0, 0.10],
    spine: [-0.05, -0.10, 0.05], hip: [0.06, 0.08, -0.04], head: [-0.11, -0.08, 0.07], gaze: [0.10, 0.46],
    bodyY: 0.02, phone: false, trackSweep: 0.85,
  },
  presentLeft: {
    // Lengan kiri menyapu tinggi menunjuk sisi kiri UI!
    lSh: [-0.38, 0.22, -2.22], lEl: [-0.36, 0, 0.16], lWr: [-0.20, 0, -0.12],
    rSh: [-0.24, -0.18, 0.44], rEl: [-0.62, 0, -0.14], rWr: [-0.10, 0, 0.08],
    spine: [-0.04, 0.16, -0.05], hip: [-0.06, -0.10, 0.04], head: [-0.07, 0.18, -0.07], gaze: [-0.38, 0.30],
    bodyY: 0.02, phone: false, trackSweep: 0.85,
  },
  pointLeft: {
    lSh: [-0.30, 0.24, -1.48], lEl: [-0.24, 0, 0.08], lWr: [-0.14, 0, -0.10],
    rSh: [-0.22, -0.14, 0.32], rEl: [-0.54, 0, -0.10], rWr: [0, 0, 0],
    spine: [0.02, 0.20, -0.05], hip: [-0.06, -0.12, 0.04], head: [-0.02, 0.22, -0.06], gaze: [-0.46, 0.14],
    bodyY: 0.01, phone: false, trackSweep: 0.65,
  },
  pointRight: {
    lSh: [-0.22, 0.14, -0.32], lEl: [-0.54, 0, 0.10], lWr: [0, 0, 0],
    rSh: [-0.30, -0.24, 1.48], rEl: [-0.24, 0, -0.08], rWr: [-0.14, 0, 0.10],
    spine: [0.02, -0.20, 0.05], hip: [0.06, 0.12, -0.04], head: [-0.02, -0.22, 0.06], gaze: [0.46, 0.14],
    bodyY: 0.01, phone: false, trackSweep: 0.65,
  },
  wave: {
    // Tangan kanan terangkat tinggi melambai bebas di atas bahu!
    lSh: [-0.22, 0.14, -0.38], lEl: [-0.56, 0, 0.12], lWr: [0, 0, -0.06],
    rSh: [-0.28, -0.15, 2.48], rEl: [-0.36, 0, -0.22], rWr: [-0.12, 0, 0.12],
    spine: [-0.04, -0.08, 0.06], hip: [0.05, 0.06, -0.04], head: [-0.04, -0.08, 0.10], gaze: [0, 0.06],
    bodyY: 0.03, phone: false, trackSweep: 0.25,
  },
  celebrate: {
    lSh: [-0.24, 0.14, -2.55], lEl: [-0.32, 0, 0.16], lWr: [-0.16, 0, -0.14],
    rSh: [-0.24, -0.14, 2.55], rEl: [-0.32, 0, -0.16], rWr: [-0.16, 0, 0.14],
    spine: [-0.08, 0, 0], hip: [0, 0, 0], head: [-0.09, 0, 0.04], gaze: [0, 0.22],
    bodyY: 0.06, phone: false, trackSweep: 0.30,
  },
  holdPhone: {
    lSh: [-0.24, 0.16, -0.34], lEl: [-0.56, 0, 0.10], lWr: [0, 0, 0],
    rSh: [-0.88, -0.24, 0.36], rEl: [-0.96, 0, -0.22], rWr: [-0.16, 0, 0.12],
    spine: [0.04, -0.12, 0.04], hip: [0.04, 0.08, -0.03], head: [0.03, -0.12, 0.07], gaze: [0.24, -0.04],
    bodyY: 0.01, phone: true, trackSweep: 0.35,
  },
  presentBoard: {
    // Tangan kanan membentang lebar ke kanan mempersilakan melihat papan di belakang!
    lSh: [-0.28, 0.18, -0.44], lEl: [-0.64, 0, 0.12], lWr: [-0.10, 0, -0.08],
    rSh: [-0.36, -0.28, 1.38], rEl: [-0.34, 0, -0.12], rWr: [-0.18, 0, 0.16],
    spine: [-0.02, -0.18, 0.05], hip: [0.06, 0.10, -0.04], head: [-0.04, -0.18, 0.06], gaze: [0.36, 0.16],
    bodyY: 0.01, phone: false, trackSweep: 0.75,
  },
  peekTablet: {
    lSh: [-0.22, 0.14, -0.42], lEl: [-0.52, 0, 0.10], lWr: [0, 0, -0.08],
    rSh: [-0.45, -0.25, 1.18], rEl: [-0.48, 0, -0.14], rWr: [-0.14, 0, 0.12],
    spine: [0.03, -0.22, 0.08], hip: [-0.04, 0.10, -0.04], head: [-0.04, -0.26, 0.11], gaze: [0.50, 0.16],
    bodyY: 0.0, phone: false, trackSweep: 0.50,
  },
  think: {
    // Tangan kanan mendekati dagu, tangan kiri rileks sedikit terbuka di samping!
    lSh: [-0.28, 0.18, -0.40], lEl: [-0.72, 0, 0.22], lWr: [0, 0, 0],
    rSh: [-1.15, 0.32, 0.28], rEl: [-1.22, 0, -0.34], rWr: [-0.22, 0, -0.12],
    spine: [0.04, 0.10, -0.05], hip: [-0.05, -0.08, 0.04], head: [-0.06, 0.14, -0.12], gaze: [0.34, 0.36],
    bodyY: 0.0, phone: false, trackSweep: 0.55,
  },
  doubleThumbs: {
    lSh: [-0.78, 0.28, -0.58], lEl: [-0.82, 0, 0.16], lWr: [-0.18, 0, -0.14],
    rSh: [-0.78, -0.28, 0.58], rEl: [-0.82, 0, -0.16], rWr: [-0.18, 0, 0.14],
    spine: [-0.05, 0, 0], hip: [0, 0, 0], head: [-0.05, 0, 0.05], gaze: [0, 0.10],
    bodyY: 0.03, phone: false, trackSweep: 0.40,
  },
};

/**
 * Parameter wajah muda kontinu untuk 8 ekspresi (morphing mulus tanpa patah!)
 */
const MOODS = {
  neutral:   { eyeHappy: 0.0, eyeWide: 0.0, star: 0.0, winkR: 0.0, cheekLift: 0.0, browYL: 0,   browYR: 0,   browArchL: 12, browArchR: 12, browTiltL: -0.03, browTiltR: 0.03,  blush: 0.26, smile: 0.35, surpO: 0 },
  smile:     { eyeHappy: 0.0, eyeWide: 0.0, star: 0.0, winkR: 0.0, cheekLift: 0.7, browYL: -3,  browYR: -3,  browArchL: 14, browArchR: 14, browTiltL: -0.05, browTiltR: 0.05,  blush: 0.35, smile: 0.75, surpO: 0 },
  happy:     { eyeHappy: 1.0, eyeWide: 0.0, star: 0.0, winkR: 0.0, cheekLift: 1.0, browYL: -8,  browYR: -8,  browArchL: 16, browArchR: 16, browTiltL: -0.06, browTiltR: 0.06,  blush: 0.44, smile: 1.00, surpO: 0 },
  excited:   { eyeHappy: 0.0, eyeWide: 0.9, star: 1.0, winkR: 0.0, cheekLift: 0.9, browYL: -14, browYR: -14, browArchL: 20, browArchR: 20, browTiltL: -0.09, browTiltR: 0.09,  blush: 0.46, smile: 1.00, surpO: 0 },
  wink:      { eyeHappy: 0.0, eyeWide: 0.3, star: 0.8, winkR: 1.0, cheekLift: 0.9, browYL: -8,  browYR: 2,   browArchL: 16, browArchR: 10, browTiltL: -0.06, browTiltR: 0.06,  blush: 0.44, smile: 0.95, surpO: 0 },
  curious:   { eyeHappy: 0.0, eyeWide: 0.2, star: 0.0, winkR: 0.0, cheekLift: 0.2, browYL: 4,   browYR: -15, browArchL: 8,  browArchR: 20, browTiltL: 0.08,  browTiltR: -0.06, blush: 0.28, smile: 0.55, surpO: 0 },
  focused:   { eyeHappy: 0.0, eyeWide: 0.0, star: 0.0, winkR: 0.0, cheekLift: 0.1, browYL: 8,   browYR: 8,   browArchL: 6,  browArchR: 6,  browTiltL: 0.13,  browTiltR: -0.13, blush: 0.24, smile: 0.30, surpO: 0 },
  surprised: { eyeHappy: 0.0, eyeWide: 1.0, star: 0.2, winkR: 0.0, cheekLift: 0.0, browYL: -16, browYR: -16, browArchL: 22, browArchR: 22, browTiltL: -0.08, browTiltR: 0.08,  blush: 0.34, smile: 0.40, surpO: 1 },
};

export class VoxelChibiCharacter {
  constructor(cfg = {}) {
    this.cfg = {
      skinColor: cfg.skinColor || '#f6d4ba',
      hairColor: cfg.hairColor || '#332724',
      hairHighlight: cfg.hairHighlight || '#644e44',
      hoodieColor: cfg.hoodieColor || '#3b5d85',
      hoodieLight: cfg.hoodieLight || '#5a87ba',
      pantsColor: cfg.pantsColor || '#293345',
      shoeColor: cfg.shoeColor || '#67d1d8',
      beard: Boolean(cfg.beard),
      mustache: Boolean(cfg.mustache),
      glasses: Boolean(cfg.glasses),
    };

    this.root = new THREE.Group();
    this.bodyGroup = new THREE.Group();
    this.root.add(this.bodyGroup);

    this._lastFaceKey = '';
    this._buildFaceCanvas();
    this._buildGeometry();
  }

  _buildFaceCanvas() {
    this.faceCanvas = document.createElement('canvas');
    this.faceCanvas.width = 512;
    this.faceCanvas.height = 440;
    this.faceCtx = this.faceCanvas.getContext('2d');
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    this.faceTex.anisotropy = 4;
    this._drawFace(MOODS.neutral, 0, 0.35, false, 0, 0);
  }

  _drawFace(mp, mouthOpen, mouthRound, blinking, gazeX, gazeY) {
    const gx = Math.round(clamp(gazeX, -1, 1) * 14);
    const gy = Math.round(clamp(gazeY, -1, 1) * 12);
    const mo = Math.round(clamp(mouthOpen, 0, 1) * 20);
    const mr = Math.round(clamp(mouthRound, 0, 1) * 6);
    const key = [
      Math.round(mp.eyeHappy * 10), Math.round(mp.eyeWide * 10),
      Math.round(mp.star * 10), Math.round(mp.winkR * 10),
      Math.round(mp.browYL), Math.round(mp.browYR),
      Math.round(mp.smile * 10), Math.round(mp.surpO * 10),
      mo, mr, blinking ? 1 : 0, gx, gy,
    ].join('|');
    if (key === this._lastFaceKey) return;
    this._lastFaceKey = key;

    const ctx = this.faceCtx;
    const W = this.faceCanvas.width;
    const H = this.faceCanvas.height;
    ctx.clearRect(0, 0, W, H);

    // 1. Pipi merona hangat muda
    for (const bx of [126, 386]) {
      const gr = ctx.createRadialGradient(bx, 282, 6, bx, 282, 52);
      gr.addColorStop(0, `rgba(244, 126, 124, ${mp.blush.toFixed(2)})`);
      gr.addColorStop(1, 'rgba(244, 126, 124, 0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(bx, 282, 52, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Alis muda ramping melengkung (interpolasi halus tiap parameter!)
    ctx.strokeStyle = '#332522';
    ctx.lineWidth = 14.5;
    ctx.lineCap = 'round';
    const drawBrow = (cx, yOff, arch, tilt) => {
      ctx.save();
      ctx.translate(cx + gx * 0.25, 158 + yOff);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.moveTo(-38, 4);
      ctx.quadraticCurveTo(0, -arch, 38, 4);
      ctx.stroke();
      ctx.restore();
    };
    drawBrow(166, mp.browYL, mp.browArchL, mp.browTiltL);
    drawBrow(346, mp.browYR, mp.browArchR, mp.browTiltR);

    // 3. Mata Muda Besar Glossy + Happy Arch + Star Sparkle + Wink!
    const drawEye = (cx, isRight) => {
      if (blinking) {
        ctx.strokeStyle = '#1b1518';
        ctx.lineWidth = 13;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 28, 234);
        ctx.quadraticCurveTo(cx, 242, cx + 28, 234);
        ctx.stroke();
        return;
      }
      const closeArch = isRight ? Math.max(mp.eyeHappy, mp.winkR) : mp.eyeHappy;
      if (closeArch > 0.55) {
        ctx.strokeStyle = '#1b1518';
        ctx.lineWidth = 17;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx + gx * 0.35, 248 - gy * 0.35, 32, Math.PI * 1.13, Math.PI * 1.87);
        ctx.stroke();
        return;
      }

      const scale = 1.0 + mp.eyeWide * 0.12;
      const ex = cx + gx * 0.80;
      const ey = 230 - gy * 0.70;
      const w = 64 * scale;
      const h = 72 * scale * (1 - closeArch * 0.35);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.roundRect(cx - w / 2, 230 - h / 2, w, h, 22 * scale); ctx.fill();

      ctx.strokeStyle = '#251d24';
      ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.45, 230 - h * 0.45);
      ctx.quadraticCurveTo(cx, 230 - h * 0.58, cx + w * 0.45, 230 - h * 0.45);
      ctx.stroke();

      const iw = 48 * scale;
      const ih = 58 * scale * (1 - closeArch * 0.25);
      const irisGr = ctx.createLinearGradient(ex, ey - ih / 2, ex, ey + ih / 2);
      irisGr.addColorStop(0, '#121626');
      irisGr.addColorStop(0.60, '#1d2742');
      irisGr.addColorStop(1, '#3b568a');
      ctx.fillStyle = irisGr;
      ctx.beginPath(); ctx.roundRect(ex - iw / 2, ey - ih / 2, iw, ih, 16 * scale); ctx.fill();

      // Kilau utama + bintang 4-sisi halus saat excited/wink!
      ctx.fillStyle = '#ffffff';
      if (mp.star > 0.35) {
        ctx.save();
        ctx.translate(ex - 7 * scale, ey - 11 * scale);
        ctx.beginPath();
        const rOut = lerp(10, 15, mp.star) * scale;
        const rIn = lerp(7, 4.5, mp.star) * scale;
        for (let k = 0; k < 8; k++) {
          const r = k % 2 === 0 ? rOut : rIn;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(ex - 8 * scale, ey - 12 * scale, 10.5 * scale, 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.beginPath(); ctx.arc(ex + 10 * scale, ey + 13 * scale, 5.2 * scale, 0, Math.PI * 2); ctx.fill();

      if (mp.cheekLift > 0.25) {
        ctx.fillStyle = this.cfg.skinColor;
        ctx.beginPath();
        ctx.ellipse(cx, 230 + h * 0.50, w * 0.56, 15 * mp.cheekLift, 0, Math.PI, Math.PI * 2);
        ctx.fill();
      }
    };
    drawEye(166, false);
    drawEye(346, true);

    // 4. Bayangan hidung mungil halus
    ctx.fillStyle = 'rgba(176, 114, 84, 0.20)';
    ctx.beginPath(); ctx.roundRect(245, 276, 22, 10, 5); ctx.fill();

    if (this.cfg.mustache) {
      ctx.fillStyle = '#2c2220';
      ctx.beginPath(); ctx.roundRect(212, 304, 88, 14, 6); ctx.fill();
    }
    if (this.cfg.beard) {
      ctx.fillStyle = '#2c2220';
      ctx.beginPath(); ctx.roundRect(226, 372, 60, 15, 7); ctx.fill();
    }

    // 5. Mulut Muda Ekspresif + Lip-Sync Kontinu Mulus
    const m = clamp(mouthOpen, 0, 1);
    const my = 332;
    if (mp.surpO > 0.5 && m < 0.25) {
      ctx.fillStyle = '#521b24';
      ctx.beginPath(); ctx.ellipse(256, my + 2, 18, 21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f28496';
      ctx.beginPath(); ctx.ellipse(256, my + 12, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (m < 0.08) {
      ctx.strokeStyle = '#5a2428';
      ctx.lineWidth = 9.5; ctx.lineCap = 'round';
      ctx.beginPath();
      const sag = lerp(10, 26, mp.smile);
      const liftR = mp.winkR > 0.5 ? -8 : 0;
      ctx.moveTo(228, my + 2);
      ctx.quadraticCurveTo(256, my + sag, 284, my + 2 + liftR);
      ctx.stroke();
    } else {
      const openT = clamp((m - 0.08) / 0.92, 0, 1);
      const roundBlend = clamp(mouthRound, 0, 1);
      const mw = lerp(lerp(46, 70, openT), lerp(38, 52, openT), roundBlend) + mp.smile * 10;
      const mh = lerp(10, 40, openT);
      const mx = 256 - mw / 2;
      const topY = my - mh * 0.42;

      ctx.fillStyle = '#571c25';
      ctx.beginPath();
      ctx.roundRect(mx, topY, mw, mh, [10, 10, Math.min(24, mh * 0.65), Math.min(24, mh * 0.65)]);
      ctx.fill();

      if (openT > 0.24) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.roundRect(mx + 8, topY + 2, mw - 16, Math.min(10, mh * 0.27), 4); ctx.fill();
      }
      if (openT > 0.20) {
        ctx.fillStyle = '#f48394';
        ctx.beginPath();
        ctx.ellipse(256, topY + mh - 4, mw * 0.31, Math.max(4, mh * 0.23), 0, Math.PI, Math.PI * 2);
        ctx.fill();
      }
    }

    this.faceTex.needsUpdate = true;
  }

  _buildGeometry() {
    const skin = toyMat(this.cfg.skinColor, { roughness: 0.56 });
    const skinDark = toyMat('#e6bc9c', { roughness: 0.62 });
    const hair = toyMat(this.cfg.hairColor, { roughness: 0.62 });
    const hairHi = toyMat(this.cfg.hairHighlight, { roughness: 0.55 });
    const hoodie = toyMat(this.cfg.hoodieColor, { roughness: 0.58 });
    const hoodieHi = toyMat(this.cfg.hoodieLight, { roughness: 0.52 });
    const hoodieDark = toyMat('#27405e', { roughness: 0.65 });
    const whiteMat = toyMat('#f8fafc', { roughness: 0.45 });
    const pants = toyMat(this.cfg.pantsColor, { roughness: 0.70 });
    const shoe = toyMat(this.cfg.shoeColor, { roughness: 0.45 });

    const castRec = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };

    // Bayangan lantai lembut
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 128; shCanvas.height = 128;
    const sctx = shCanvas.getContext('2d');
    const sg = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    sg.addColorStop(0, 'rgba(15, 23, 42, 0.30)');
    sg.addColorStop(0.65, 'rgba(15, 23, 42, 0.11)');
    sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    sctx.fillStyle = sg; sctx.fillRect(0, 0, 128, 128);
    const shTex = new THREE.CanvasTexture(shCanvas);
    this.shadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.4),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
    );
    this.shadowDisc.rotation.x = -Math.PI / 2;
    this.shadowDisc.position.y = 0.015;
    this.root.add(this.shadowDisc);

    // ===== PELVIS / PINGGUL (Pusat gerak berat badan & contrapposto!) =====
    this.pelvisGroup = new THREE.Group();
    this.pelvisGroup.position.set(0, 0.74, 0);
    this.bodyGroup.add(this.pelvisGroup);

    // ===== KAKI 2-SENDI (PAHA + LUTUT MENEKUK + BETIS + SEPATU) =====
    const makeArticulatedLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.27, 0, 0);

      const thigh = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.38, 0.30, 0.40, 0.06, 3), pants));
      thigh.position.y = -0.14;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.28, 0);
      hip.add(knee);

      const shin = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.35, 0.26, 0.37, 0.055, 3), pants));
      shin.position.y = -0.12;
      knee.add(shin);

      const sneaker = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.42, 0.22, 0.56, 0.06, 3), shoe));
      sneaker.position.set(0, -0.30, 0.06);
      knee.add(sneaker);

      const sole = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.44, 0.08, 0.58, 0.03, 2), whiteMat));
      sole.position.set(0, -0.41, 0.06);
      knee.add(sole);

      this.pelvisGroup.add(hip);
      return { hip, knee };
    };

    this.leftLeg = makeArticulatedLeg(-1);
    this.rightLeg = makeArticulatedLeg(1);

    // ===== SPINE / TORSO HOODIE (Bisa condong & memutar berlawanan dengan pinggul!) =====
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.set(0, 0.02, 0);
    this.pelvisGroup.add(this.torsoGroup);

    const torsoMesh = castRec(new THREE.Mesh(createRoundedBoxGeometry(1.16, 1.06, 0.72, 0.08, 4), hoodie));
    torsoMesh.position.y = 0.52; this.torsoGroup.add(torsoMesh);

    const pocket = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.76, 0.36, 0.12, 0.04, 3), hoodieHi));
    pocket.position.set(0, 0.30, 0.34); this.torsoGroup.add(pocket);

    const zipLine = new THREE.Mesh(createRoundedBoxGeometry(0.045, 0.94, 0.04, 0.015, 2), hoodieDark);
    zipLine.position.set(0, 0.54, 0.365); this.torsoGroup.add(zipLine);

    const collar = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.72, 0.18, 0.66, 0.06, 3), hoodieDark));
    collar.position.set(0, 1.04, -0.02); this.torsoGroup.add(collar);

    this.cords = [];
    for (const sx of [-0.14, 0.14]) {
      const cordPivot = new THREE.Group();
      cordPivot.position.set(sx, 0.98, 0.378);
      const cord = new THREE.Mesh(createRoundedBoxGeometry(0.046, 0.24, 0.04, 0.015, 2), whiteMat);
      cord.position.y = -0.12;
      cordPivot.add(cord);
      this.torsoGroup.add(cordPivot);
      this.cords.push(cordPivot);
    }

    const neck = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.38, 0.22, 0.36, 0.05, 2), skinDark));
    neck.position.set(0, 1.12, 0); this.torsoGroup.add(neck);

    // ===== LENGAN 2-SENDI BERKONTRAS (Strip terang + Manset putih agar gestur 100% terbaca!) =====
    const makeArticulatedArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.78, 0.94, 0.02);

      const upper = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.35, 0.42, 0.35, 0.065, 3), hoodieHi));
      upper.position.y = -0.17; shoulder.add(upper);

      // Aksen bahu halus memisahkan siluet lengan dari badan hoodie
      const shStripe = new THREE.Mesh(createRoundedBoxGeometry(0.37, 0.08, 0.37, 0.02, 2), whiteMat);
      shStripe.position.y = -0.04; shoulder.add(shStripe);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.36, 0);
      shoulder.add(elbow);

      const lower = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.33, 0.36, 0.33, 0.06, 3), hoodieHi));
      lower.position.y = -0.15; elbow.add(lower);

      // Manset putih cerah agar ujung lengan sangat menonjol saat bergerak!
      const cuff = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.36, 0.11, 0.36, 0.03, 2), whiteMat));
      cuff.position.y = -0.32; elbow.add(cuff);

      const wrist = new THREE.Group();
      wrist.position.set(0, -0.39, 0);
      elbow.add(wrist);

      const hand = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.28, 0.28, 0.26, 0.07, 3), skin));
      hand.position.y = -0.09; wrist.add(hand);

      // Ibu jari + jari telunjuk mungil agar gestur menunjuk & melambai tampak hidup!
      const thumb = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.10, 0.14, 0.10, 0.035, 2), skin));
      thumb.position.set(-side * 0.14, -0.05, 0.08);
      thumb.rotation.z = side * 0.35;
      wrist.add(thumb);

      this.torsoGroup.add(shoulder);
      return { shoulder, elbow, wrist };
    };

    this.leftArm = makeArticulatedArm(-1);
    this.rightArm = makeArticulatedArm(1);

    this.phoneProp = new THREE.Group();
    const phoneBody = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.26, 0.44, 0.045, 0.02, 2), toyMat('#1e293b', { roughness: 0.3 })));
    const phoneScr = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.36), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    phoneScr.position.z = 0.025;
    this.phoneProp.add(phoneBody, phoneScr);
    this.phoneProp.position.set(0, -0.12, 0.16);
    this.phoneProp.rotation.x = -0.35;
    this.phoneProp.visible = false;
    this.rightArm.wrist.add(this.phoneProp);

    // ===== KEPALA CHIBI MUDA =====
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.16, 0);
    this.headGroup.scale.set(1.16, 1.10, 1.12);
    this.torsoGroup.add(this.headGroup);

    const headBox = castRec(new THREE.Mesh(createRoundedBoxGeometry(1.56, 1.34, 1.30, 0.12, 4), skin));
    headBox.position.y = 0.67; this.headGroup.add(headBox);

    for (const sx of [-0.82, 0.82]) {
      const ear = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.18, 0.32, 0.24, 0.06, 2), skinDark));
      ear.position.set(sx, 0.60, -0.02); this.headGroup.add(ear);
    }

    const nose = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.11, 0.11, 0.09, 0.04, 2), skinDark));
    nose.position.set(0, 0.56, 0.665); this.headGroup.add(nose);

    const facePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 1.17),
      new THREE.MeshBasicMaterial({ map: this.faceTex, transparent: true, depthWrite: false })
    );
    facePlane.position.set(0, 0.64, 0.656);
    this.headGroup.add(facePlane);

    const hairCrown = castRec(new THREE.Mesh(createRoundedBoxGeometry(1.66, 0.34, 1.40, 0.07, 3), hair));
    hairCrown.position.set(0, 1.28, -0.02); this.headGroup.add(hairCrown);

    const hairTopVol = castRec(new THREE.Mesh(createRoundedBoxGeometry(1.38, 0.20, 1.18, 0.06, 3), hair));
    hairTopVol.position.set(-0.06, 1.47, -0.02); this.headGroup.add(hairTopVol);

    const hairStreak = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.62, 0.18, 0.32, 0.05, 2), hairHi));
    hairStreak.position.set(0.30, 1.45, 0.36); this.headGroup.add(hairStreak);

    const bangLeft = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.68, 0.25, 0.18, 0.05, 2), hair));
    bangLeft.position.set(-0.46, 1.12, 0.64); this.headGroup.add(bangLeft);

    const bangMid = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.48, 0.18, 0.18, 0.05, 2), hairHi));
    bangMid.position.set(0.06, 1.15, 0.64); this.headGroup.add(bangMid);

    const bangRight = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.50, 0.23, 0.18, 0.05, 2), hair));
    bangRight.position.set(0.54, 1.12, 0.64); this.headGroup.add(bangRight);

    const hairBack = castRec(new THREE.Mesh(createRoundedBoxGeometry(1.64, 0.92, 0.24, 0.06, 3), hair));
    hairBack.position.set(0, 0.88, -0.60); this.headGroup.add(hairBack);

    for (const sx of [-0.77, 0.77]) {
      const sideHair = castRec(new THREE.Mesh(createRoundedBoxGeometry(0.16, 0.56, 0.86, 0.05, 2), hair));
      sideHair.position.set(sx, 0.96, -0.16); this.headGroup.add(sideHair);
    }

    if (this.cfg.glasses) {
      const frameMat = toyMat('#1e293b', { roughness: 0.25, metalness: 0.35 });
      const lensMat = toyMat('#e0f2fe', { roughness: 0.1, transparent: true, opacity: 0.28 });
      const glGroup = new THREE.Group();
      glGroup.position.set(0, 0.66, 0.69);
      for (const sx of [-0.30, 0.30]) {
        const rim = new THREE.Mesh(createRoundedBoxGeometry(0.46, 0.34, 0.05, 0.02, 2), frameMat);
        rim.position.x = sx;
        const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.26), lensMat);
        lens.position.set(sx, 0, 0.03);
        glGroup.add(rim, lens);
      }
      const bridge = new THREE.Mesh(createRoundedBoxGeometry(0.16, 0.06, 0.05, 0.01, 2), frameMat);
      glGroup.add(bridge);
      this.headGroup.add(glGroup);
    }
  }

  /**
   * Solver Hierarkis v3.0:
   * - Pose besar bersiluet jelas + Contrapposto Pelvis/Spine + Lutut Menekuk saat jalan
   * - Gestur presenter melengkung luas & santai (tangan kiri/kanan bergantian nyata!)
   * - Follow-through kepala 180ms + Wajah Parametrik Morphing Halus!
   */
  update(t, lt, charCfg = {}, uiFeedback = null) {
    let poseState = clonePose(POSES[charCfg.pose || 'idle'] || POSES.idle, charCfg.pose || 'idle');
    let moodParams = { ...(MOODS[charCfg.mood || 'smile'] || MOODS.smile) };
    let targetX = charCfg.x ?? 0;
    let targetY = charCfg.y ?? 0;
    let targetRotY = charCfg.rotY ?? 0;
    let targetScale = charCfg.scale ?? 1.0;

    let walkVx = 0;

    const kfs = Array.isArray(charCfg.keyframes) ? charCfg.keyframes : [];
    for (let i = 0; i < kfs.length; i++) {
      const kf = kfs[i];
      if (lt >= kf.t) {
        const transDur = kf.dur || 1.15;
        const u = clamp((lt - kf.t) / transDur, 0, 1);
        const p = smootherstep(u);
        if (kf.pose && POSES[kf.pose]) {
          poseState = lerpPose(poseState, clonePose(POSES[kf.pose], kf.pose), p);
        }
        if (kf.mood && MOODS[kf.mood]) {
          moodParams = lerpMood(moodParams, MOODS[kf.mood], p);
        }
        if (typeof kf.x === 'number') {
          const dx = kf.x - targetX;
          if (u > 0 && u < 1) {
            walkVx += (dx * 30 * u * u * (1 - u) * (1 - u)) / transDur;
          }
          targetX = lerp(targetX, kf.x, p);
        }
        if (typeof kf.y === 'number') targetY = lerp(targetY, kf.y, p);
        if (typeof kf.rotY === 'number') targetRotY = lerp(targetRotY, kf.rotY, p);
        if (typeof kf.scale === 'number') targetScale = lerp(targetScale, kf.scale, p);
      }
    }

    // Padukan reaksi wajah dari animasi UI 2D secara halus
    const fb = uiFeedback || { lookX: 0, lookY: 0.1, sweepX: 0, reactMood: null };
    if (charCfg.reactToUI !== false && fb.reactMood && MOODS[fb.reactMood]) {
      moodParams = lerpMood(moodParams, MOODS[fb.reactMood], 0.85);
    }

    const speakSmooth = getSpeakingPresence(t);
    const mouthSmooth = getSmoothSpeech(t);

    // 1. Animasi Langkah Jalan 2-Sendi Kiri ↔ Kanan (Paha + Lutut Menekuk + Contrapposto!)
    const walkSpeed = clamp(Math.abs(walkVx) * 1.2, 0, 1);
    const walkTurn = clamp(walkVx * 0.42, -0.38, 0.38);
    const walkBank = clamp(-walkVx * 0.10, -0.09, 0.09);
    const stridePhase = t * 6.4;
    const sSin = Math.sin(stridePhase);
    const sCos = Math.cos(stridePhase);

    // Paha mengayun + lutut belakang menekuk luwes saat melangkah!
    const hipSwingL = sSin * 0.46 * walkSpeed;
    const hipSwingR = -sSin * 0.46 * walkSpeed;
    const kneeFlexL = (0.5 - 0.5 * sCos) * 0.58 * walkSpeed;
    const kneeFlexR = (0.5 + 0.5 * sCos) * 0.58 * walkSpeed;
    const stepBounce = (0.5 - 0.5 * Math.cos(stridePhase * 2)) * 0.075 * walkSpeed;
    const walkArmSwing = sSin * 0.30 * walkSpeed;

    // 2. Gerak Hidup Santai & Contrapposto Pelvis ↔ Spine (Besar, Luwes, Bebas Kaku!)
    const sweepFollow = (fb.sweepX || 0) * poseState.trackSweep;
    const breathe = Math.sin(t * 1.55) * 0.030;
    const calmBob = Math.sin(t * 2.05) * 0.018 * speakSmooth;

    // Pinggul menggeser berat badan lembut dari kaki kiri ke kaki kanan tiap ~4 detik
    const weightCycle = Math.sin(t * 0.82);
    const hipShiftX = poseState.hip[0] + weightCycle * 0.068;
    const hipYaw = poseState.hip[1] + weightCycle * 0.065 + walkTurn * 0.55;
    const hipRoll = poseState.hip[2] + weightCycle * 0.036 + walkBank * 0.6;

    // Dada (Spine) bergerak berlawanan lembut dengan pinggul (contrapposto!) & menghadap ke target UI
    const spinePitch = poseState.spine[0] + speakSmooth * 0.045 + walkSpeed * 0.06 + Math.sin(t * 1.55 - 0.4) * 0.025;
    const spineYaw = poseState.spine[1] - weightCycle * 0.04 + sweepFollow * 0.22 + Math.sin(t * 0.68) * 0.09 + walkTurn * 0.45;
    const spineRoll = poseState.spine[2] - weightCycle * 0.03 + Math.sin(t * 0.82 - 0.35) * 0.045 + walkBank * 0.5;

    // Kepala punya follow-through lembut (terlambat ~180ms dari dada!) + ekspresi miring hidup!
    const headLagYaw = Math.sin(t * 0.68 - 0.28) * 0.11 + (fb.lookX || 0) * 0.22;
    const headLagRoll = Math.sin(t * 0.88 - 0.35) * 0.068 + (fb.lookX || 0) * 0.07;
    const headPitch = poseState.head[0] - (fb.lookY || 0) * 0.14 + Math.sin(t * 1.95) * 0.042 * speakSmooth - breathe * 0.5;

    // 3. Gestur Tangan 2-Sendi Luas & Ekspresif (Bergantian Kiri ↔ Kanan saat Bicara!)
    const wTyp = poseState.wTyp;
    const wWave = poseState.wWave;
    const wCeleb = poseState.wCeleb;
    const wExp = poseState.wExp;
    const notTyp = 1 - wTyp;

    // Gelombang presenter bergantian lambat (1.45 rad/s): satu tangan membuka lebar lalu bergantian!
    const talkWaveL = Math.sin(t * 1.45);
    const talkWaveR = Math.sin(t * 1.45 + Math.PI * 0.9);
    const ampPitch = lerp(0.13, 0.28, wExp);
    const ampOut = lerp(0.08, 0.26, wExp);
    const ampElb = lerp(0.12, 0.26, wExp);

    const gestPitchL = notTyp * talkWaveL * (0.05 + ampPitch * speakSmooth);
    const gestPitchR = notTyp * talkWaveR * (0.05 + ampPitch * speakSmooth);
    const gestOutL = notTyp * (0.5 + 0.5 * talkWaveL) * ampOut * speakSmooth;
    const gestOutR = notTyp * (0.5 + 0.5 * talkWaveR) * ampOut * speakSmooth;
    const gestElbL = notTyp * Math.cos(t * 1.45) * (0.05 + ampElb * speakSmooth);
    const gestElbR = notTyp * Math.cos(t * 1.45 + Math.PI * 0.9) * (0.05 + ampElb * speakSmooth);

    // Tangan penunjuk menyapu lebar mengikuti arah kartu/kursor UI!
    const handAimY = sweepFollow * 0.38;
    const handAimZ = -sweepFollow * 0.24;

    const typL = wTyp * Math.sin(t * 5.0) * 0.06;
    const typR = wTyp * Math.cos(t * 5.4) * 0.06;
    const waveElb = wWave * Math.sin(t * 4.0) * 0.30;
    const waveWri = wWave * Math.sin(t * 4.0 - 0.4) * 0.22;
    const celebFloat = wCeleb * (Math.sin(t * 2.5) * 0.5 + 0.5) * 0.065;

    // ===== TERAPKAN TRANSFORMASI HIERARKIS =====
    this.root.position.set(targetX, targetY, 0);
    this.root.rotation.y = targetRotY + walkTurn * 0.35;
    this.root.scale.setScalar(targetScale);

    // Pelvis (Pinggul): bergeser & membal lembut
    const liftY = poseState.bodyY + breathe + calmBob + celebFloat + stepBounce;
    this.pelvisGroup.position.set(hipShiftX, 0.74 + liftY, 0);
    this.pelvisGroup.rotation.set(0, hipYaw, hipRoll);
    this.shadowDisc.position.x = hipShiftX * 0.6;
    this.shadowDisc.scale.setScalar(clamp(1.0 - liftY * 0.35, 0.84, 1.04));

    // Lutut santai sedikit menekuk bergantian saat berat badan bergeser (bebas lutut kaku!)
    const standKneeL = (1 - walkSpeed) * (0.06 + Math.max(0, weightCycle) * 0.09);
    const standKneeR = (1 - walkSpeed) * (0.06 + Math.max(0, -weightCycle) * 0.09);

    this.leftLeg.hip.rotation.set(hipSwingL - standKneeL * 0.5 + celebFloat * 0.3, 0, -hipRoll * 0.65);
    this.leftLeg.knee.rotation.set(kneeFlexL + standKneeL, 0, 0);

    this.rightLeg.hip.rotation.set(hipSwingR - standKneeR * 0.5 + celebFloat * 0.25, 0, -hipRoll * 0.65);
    this.rightLeg.knee.rotation.set(kneeFlexR + standKneeR, 0, 0);

    // Dada / Spine
    this.torsoGroup.rotation.set(spinePitch, spineYaw, spineRoll);

    // Kepala
    this.headGroup.rotation.set(
      headPitch,
      poseState.head[1] + headLagYaw,
      poseState.head[2] + headLagRoll
    );

    // Tali hoodie bergoyang alami karena inersia
    this.cords.forEach((c, idx) => {
      c.rotation.z = -(spineRoll + hipRoll) * 1.5 + Math.sin(t * 1.8 + idx) * 0.03;
      c.rotation.x = 0.05 + (celebFloat + stepBounce) * 0.5;
    });

    // Lengan Kiri (Bahu + Siku + Pergelangan — Z negatif = membuka keluar ke kiri!)
    this.leftArm.shoulder.rotation.set(
      poseState.lSh[0] + typL - gestPitchL + walkArmSwing,
      poseState.lSh[1] + spineYaw * 0.18 + handAimY * 0.45,
      poseState.lSh[2] - breathe * 1.1 - gestOutL + handAimZ * 0.35
    );
    this.leftArm.elbow.rotation.set(
      clamp(poseState.lEl[0] + gestElbL - typL * 0.6, -1.55, -0.10),
      poseState.lEl[1],
      poseState.lEl[2]
    );
    this.leftArm.wrist.rotation.set(
      poseState.lWr[0] + Math.sin(t * 1.7) * 0.14 * speakSmooth,
      poseState.lWr[1],
      poseState.lWr[2] + Math.cos(t * 1.5) * 0.10 * speakSmooth
    );

    // Lengan Kanan (Bahu + Siku + Pergelangan — Z positif = membuka keluar ke kanan!)
    this.rightArm.shoulder.rotation.set(
      poseState.rSh[0] + typR - gestPitchR - walkArmSwing,
      poseState.rSh[1] + spineYaw * 0.18 + handAimY * 0.55,
      poseState.rSh[2] + breathe * 1.1 + gestOutR - handAimZ * 0.45
    );
    this.rightArm.elbow.rotation.set(
      clamp(poseState.rEl[0] + gestElbR - typR * 0.6, -1.55, -0.10),
      poseState.rEl[1],
      poseState.rEl[2] + waveElb
    );
    this.rightArm.wrist.rotation.set(
      poseState.rWr[0] + Math.cos(t * 1.7) * 0.14 * speakSmooth,
      poseState.rWr[1],
      poseState.rWr[2] + waveWri
    );

    this.phoneProp.visible = poseState.phone > 0.45;

    // Kedip mata alami tiap ~3.35 detik
    const blinkCycle = t % 3.35;
    const isBlinking = blinkCycle > 3.19 && blinkCycle < 3.31;

    // Lirikan pupil mata halus mengikuti UI + sesekali menatap penonton
    const uiGazeBlend = 0.68 + 0.32 * Math.sin(t * 0.62);
    const targetGazeX = charCfg.lookX ?? lerp(poseState.gaze[0], fb.lookX || 0, 0.72);
    const targetGazeY = charCfg.lookY ?? lerp(poseState.gaze[1], fb.lookY || 0, 0.72);
    const finalGazeX = targetGazeX * uiGazeBlend + Math.sin(t * 0.45) * 0.06;
    const finalGazeY = targetGazeY * uiGazeBlend + Math.cos(t * 0.58) * 0.04;

    const mouthRound = 0.35 + 0.30 * Math.sin(t * 3.1);
    const mouthOpen = clamp((mouthSmooth - 0.06) * 1.25, 0, 0.94);

    this._drawFace(moodParams, mouthOpen, mouthRound, isBlinking, finalGazeX, finalGazeY);
  }
}

function clonePose(p, name = '') {
  return {
    lSh: [...p.lSh], lEl: [...p.lEl], lWr: [...p.lWr],
    rSh: [...p.rSh], rEl: [...p.rEl], rWr: [...p.rWr],
    spine: [...p.spine], hip: [...p.hip], head: [...p.head],
    gaze: [...p.gaze], bodyY: p.bodyY, phone: p.phone ? 1 : 0, trackSweep: p.trackSweep ?? 0.3,
    wTyp: name === 'typing' ? 1 : 0,
    wWave: name === 'wave' ? 1 : 0,
    wCeleb: name === 'celebrate' ? 1 : 0,
    wExp: name === 'explain' ? 1 : 0,
  };
}

function lerpPose(a, b, t) {
  const b3 = (u, v) => [lerp(u[0], v[0], t), lerp(u[1], v[1], t), lerp(u[2], v[2], t)];
  return {
    lSh: b3(a.lSh, b.lSh), lEl: b3(a.lEl, b.lEl), lWr: b3(a.lWr, b.lWr),
    rSh: b3(a.rSh, b.rSh), rEl: b3(a.rEl, b.rEl), rWr: b3(a.rWr, b.rWr),
    spine: b3(a.spine, b.spine), hip: b3(a.hip, b.hip), head: b3(a.head, b.head),
    gaze: [lerp(a.gaze[0], b.gaze[0], t), lerp(a.gaze[1], b.gaze[1], t)],
    bodyY: lerp(a.bodyY, b.bodyY, t),
    phone: lerp(a.phone, b.phone, t),
    trackSweep: lerp(a.trackSweep, b.trackSweep, t),
    wTyp: lerp(a.wTyp, b.wTyp, t),
    wWave: lerp(a.wWave, b.wWave, t),
    wCeleb: lerp(a.wCeleb, b.wCeleb, t),
    wExp: lerp(a.wExp, b.wExp, t),
  };
}

function lerpMood(a, b, t) {
  const out = {};
  for (const k of Object.keys(a)) out[k] = lerp(a[k], b[k], t);
  return out;
}
