/* ============================================================================
   NEVAN MOTION 3D v2.0 — engine/nm3d-scenes.js
   9 Latar Studio 3D Interaktif dengan:
     - Animasi pop-in pegas untuk tanaman, papan, meja, & gedung saat masuk adegan
     - Props 3D hidup (monitor timeline interaktif, balok kaca equalizer reaktif suara,
       lampu layar laptop berkilau, kilau layar Tablet 3D, awan voxel melayang, bokeh hidup)
   ============================================================================ */
import * as THREE from '/vendor/three/build/three.module.min.js';
import { createRoundedBoxGeometry, toyMat, clamp, lerp, easeOutCubic, springPop } from './nm3d-core.js';

function makeCanvasTex(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildVoxelPlant(scale = 1.0) {
  const g = new THREE.Group();
  const potMat = toyMat('#475569', { roughness: 0.72 });
  const soilMat = toyMat('#4a3728', { roughness: 0.9 });
  const stemMat = toyMat('#6b4f3a', { roughness: 0.8 });
  const leafA = toyMat('#5eb562', { roughness: 0.62 });
  const leafB = toyMat('#76cc78', { roughness: 0.58 });
  const leafC = toyMat('#489c4e', { roughness: 0.66 });

  const pot = new THREE.Mesh(createRoundedBoxGeometry(0.92, 0.74, 0.92, 0.08, 3), potMat);
  pot.position.y = 0.37; pot.castShadow = true; pot.receiveShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(createRoundedBoxGeometry(1.02, 0.14, 1.02, 0.04, 2), toyMat('#64748b', { roughness: 0.65 }));
  rim.position.y = 0.74; rim.castShadow = true;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.84), soilMat);
  soil.position.y = 0.78;
  g.add(soil);

  const foliage = new THREE.Group();
  foliage.position.y = 0.78;
  g.add(foliage);

  const trunk = new THREE.Mesh(createRoundedBoxGeometry(0.18, 0.72, 0.18, 0.04, 2), stemMat);
  trunk.position.y = 0.34; trunk.castShadow = true;
  foliage.add(trunk);

  const clusters = [
    [0, 0.84, 0, 0.92, 0.62, 0.92, leafA],
    [-0.44, 0.70, 0.12, 0.64, 0.50, 0.64, leafC],
    [0.45, 0.76, -0.08, 0.66, 0.52, 0.66, leafB],
    [0.05, 1.24, 0.04, 0.68, 0.48, 0.68, leafB],
    [-0.22, 1.10, -0.24, 0.52, 0.42, 0.52, leafC],
  ];
  clusters.forEach(([x, y, z, w, h, d, m]) => {
    const b = new THREE.Mesh(createRoundedBoxGeometry(w, h, d, 0.10, 3), m);
    b.position.set(x, y, z);
    b.castShadow = true; b.receiveShadow = true;
    foliage.add(b);
  });

  g.userData.foliage = foliage;
  g.scale.setScalar(scale);
  return g;
}

function buildVoxelCloud(scale = 1.0) {
  const g = new THREE.Group();
  const mat = toyMat('#ffffff', { roughness: 0.85, transparent: true, opacity: 0.92 });
  const parts = [
    [0, 0, 0, 1.4, 0.55, 0.7],
    [-0.55, 0.18, 0.05, 0.85, 0.55, 0.6],
    [0.45, 0.24, -0.05, 0.92, 0.62, 0.62],
  ];
  parts.forEach(([x, y, z, w, h, d]) => {
    const m = new THREE.Mesh(createRoundedBoxGeometry(w, h, d, 0.14, 3), mat);
    m.position.set(x, y, z);
    g.add(m);
  });
  g.scale.setScalar(scale);
  return g;
}

function buildStudioBackdrop({ wallColor = '#f4efe7', slatColor = '#ebe3d6', floorColor = '#e6ded2', dark = false } = {}) {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 22),
    toyMat(floorColor, { roughness: dark ? 0.60 : 0.78 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 18),
    toyMat(wallColor, { roughness: 0.88 })
  );
  wall.position.set(0, 7.5, -4.6);
  wall.receiveShadow = true;
  g.add(wall);

  const slatMat = toyMat(slatColor, { roughness: 0.82 });
  for (let i = -9; i <= 9; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 16, 0.12), slatMat);
    slat.position.set(i * 0.72, 7.5, -4.52);
    slat.receiveShadow = true;
    g.add(slat);
  }
  return g;
}

export class StudioEnvironmentManager {
  constructor(scene, renderer, opts = {}) {
    this.scene = scene;
    this.renderer = renderer;
    this.motionOnly = Boolean(opts.motionOnly);
    this.envs = {};
    this.activeKey = null;
    this._setupLights();
    this._buildAllEnvs();
    this._buildMotionAccents();
  }

  _buildMotionAccents() {
    const g = new THREE.Group();
    const specs = [
      { kind: 'torus', pos: [-2.85, 4.45, -2.35], col: '#38bdf8', scale: 0.56, spd: 0.65 },
      { kind: 'cube',  pos: [2.95, 4.10, -2.20],  col: '#818cf8', scale: 0.46, spd: 0.55 },
      { kind: 'octa',  pos: [-2.70, 1.85, -1.75], col: '#34d399', scale: 0.40, spd: 0.72 },
      { kind: 'torus', pos: [2.80, 1.60, -1.95],  col: '#f59e0b', scale: 0.48, spd: 0.58 },
      { kind: 'cube',  pos: [-3.30, 3.15, -3.10], col: '#60a5fa', scale: 0.36, spd: 0.48 },
      { kind: 'octa',  pos: [3.25, 2.95, -2.90],  col: '#f472b6', scale: 0.34, spd: 0.62 },
    ];
    this._motionAccents = specs.map((sp, i) => {
      let geo;
      if (sp.kind === 'torus') geo = new THREE.TorusGeometry(0.62, 0.16, 16, 36);
      else if (sp.kind === 'octa') geo = new THREE.OctahedronGeometry(0.62, 0);
      else geo = createRoundedBoxGeometry(0.84, 0.84, 0.84, 0.16, 3);

      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(sp.col),
        roughness: 0.28,
        metalness: 0.18,
        emissive: new THREE.Color(sp.col),
        emissiveIntensity: 0.14,
        transparent: true,
        opacity: 0.82,
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
      m.scale.setScalar(sp.scale);
      g.add(m);
      return { m, mat, basePos: sp.pos, baseScale: sp.scale, spd: sp.spd, phase: i * 1.15 };
    });
    g.visible = this.motionOnly;
    this.motionAccentGroup = g;
    this.scene.add(g);
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xfff9f0, 0xcbd5e1, 1.15);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff6e8, 1.55);
    this.keyLight.position.set(4.5, 8.2, 6.2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 26;
    this.keyLight.shadow.camera.left = -6;
    this.keyLight.shadow.camera.right = 6;
    this.keyLight.shadow.camera.top = 7;
    this.keyLight.shadow.camera.bottom = -3;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.radius = 4;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    this.fillLight.position.set(-5.5, 4.5, 4.0);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0x60a5fa, 0.35);
    this.rimLight.position.set(0, 5.5, -5.0);
    this.scene.add(this.rimLight);
  }

  _buildAllEnvs() {
    this.envs.studioDesk = this._buildStudioDesk();
    this.envs.studioWhiteboard = this._buildStudioWhiteboard();
    this.envs.nightCoding = this._buildNightCoding();
    this.envs.creativeBoard = this._buildCreativeBoard();
    this.envs.portfolioStand = this._buildPortfolioStand();
    this.envs.nightCity = this._buildNightCity();
    this.envs.dashboardDesk = this._buildDashboardDesk();
    this.envs.tabletShowcase = this._buildTabletShowcase();
    this.envs.skyCityCTA = this._buildSkyCityCTA();

    Object.values(this.envs).forEach(e => {
      e.group.visible = false;
      this.scene.add(e.group);
    });
  }

  // 1. STUDIO DESK
  _buildStudioDesk() {
    const g = buildStudioBackdrop({ wallColor: '#f5f0e8', slatColor: '#ebe2d4', floorColor: '#e8dfd3' });

    const pL = buildVoxelPlant(1.08); pL.position.set(-2.35, 0, -1.85); g.add(pL);
    const pR = buildVoxelPlant(1.18); pR.position.set(2.38, 0, -2.05); g.add(pR);

    const desk = new THREE.Group();
    const wood = toyMat('#dec098', { roughness: 0.56 });
    const legMat = toyMat('#475569', { roughness: 0.65 });

    const top = new THREE.Mesh(createRoundedBoxGeometry(4.5, 0.16, 1.35, 0.04, 3), wood);
    top.position.set(0, 0.86, 1.05); top.castShadow = true; top.receiveShadow = true;
    desk.add(top);

    for (const sx of [-1.85, 1.85]) {
      const leg = new THREE.Mesh(createRoundedBoxGeometry(0.16, 0.84, 0.85, 0.03, 2), legMat);
      leg.position.set(sx, 0.42, 1.05); leg.castShadow = true;
      desk.add(leg);
    }

    const alu = toyMat('#cbd5e1', { roughness: 0.34, metalness: 0.35 });
    const laptop = new THREE.Group();
    laptop.position.set(-0.08, 0.96, 0.98);
    laptop.rotation.y = 0.08;

    const base = new THREE.Mesh(createRoundedBoxGeometry(1.12, 0.06, 0.74, 0.02, 2), alu);
    base.castShadow = true;
    laptop.add(base);

    const lid = new THREE.Mesh(createRoundedBoxGeometry(1.12, 0.72, 0.055, 0.02, 2), alu);
    lid.position.set(0, 0.36, 0.34); lid.rotation.x = -0.18; lid.castShadow = true;
    laptop.add(lid);

    const logoMat = toyMat('#f8fafc', { roughness: 0.2, emissive: '#38bdf8', emissiveIntensity: 0.45 });
    const logoDot = new THREE.Mesh(createRoundedBoxGeometry(0.17, 0.17, 0.02, 0.04, 2), logoMat);
    logoDot.position.set(0, 0.36, 0.372); logoDot.rotation.x = -0.18;
    laptop.add(logoDot);

    const pad = new THREE.Mesh(createRoundedBoxGeometry(0.62, 0.025, 0.42, 0.01, 2), toyMat('#7dd3fc', { roughness: 0.45 }));
    pad.position.set(0.95, 0.95, 1.05);
    desk.add(pad);

    const mug = new THREE.Mesh(createRoundedBoxGeometry(0.24, 0.28, 0.24, 0.06, 3), toyMat('#fef3c7', { roughness: 0.4 }));
    mug.position.set(-1.35, 1.08, 0.98); mug.castShadow = true;
    desk.add(mug);

    desk.add(laptop);
    g.add(desk);

    return {
      group: g,
      bg: '#f2ece2',
      fog: ['#f2ece2', 11, 22],
      lights: { hemi: [0xfffaf2, 0xd6d3cd, 1.2], key: [0xfff5e4, 1.5], fill: [0xdbeafe, 0.65], rim: [0xfde68a, 0.35] },
      update: (t, lt) => {
        const pop = springPop(lt, 0.5, 9.5, 6.2);
        desk.position.y = lerp(-0.35, 0, easeOutCubic(clamp(lt / 0.42, 0, 1)));
        pL.userData.foliage.rotation.z = Math.sin(t * 1.4) * 0.045;
        pR.userData.foliage.rotation.z = Math.cos(t * 1.2) * 0.045;
        pL.scale.setScalar(1.08 * (0.85 + 0.15 * pop));
        pR.scale.setScalar(1.18 * (0.85 + 0.15 * pop));
        logoMat.emissiveIntensity = 0.35 + Math.sin(t * 4.5) * 0.25;
      },
    };
  }

  // 2. STUDIO WHITEBOARD
  _buildStudioWhiteboard() {
    const g = buildStudioBackdrop({ wallColor: '#f3efe8', slatColor: '#e9e2d7', floorColor: '#e6dfd5' });
    const pL = buildVoxelPlant(1.06); pL.position.set(-2.25, 0, -1.75); g.add(pL);
    const pR = buildVoxelPlant(0.95); pR.position.set(2.45, 0, -2.25); g.add(pR);

    const easel = new THREE.Group();
    easel.position.set(1.22, 0, -1.35);
    easel.rotation.y = -0.12;

    const poleMat = toyMat('#334155', { roughness: 0.45, metalness: 0.3 });
    const pole = new THREE.Mesh(createRoundedBoxGeometry(0.12, 1.95, 0.12, 0.03, 2), poleMat);
    pole.position.y = 0.98; pole.castShadow = true;
    const baseFoot = new THREE.Mesh(createRoundedBoxGeometry(0.92, 0.08, 0.56, 0.03, 2), poleMat);
    baseFoot.position.y = 0.04;
    easel.add(pole, baseFoot);

    const frame = new THREE.Mesh(createRoundedBoxGeometry(2.35, 1.65, 0.12, 0.07, 3), toyMat('#ffffff', { roughness: 0.45 }));
    frame.position.set(0, 1.95, 0); frame.castShadow = true; frame.receiveShadow = true;
    easel.add(frame);

    const boardTex = makeCanvasTex(512, 360, (ctx, W, H) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#64748b'; ctx.font = '700 26px "Segoe UI", sans-serif';
      ctx.fillText('Media Visual', 34, 54);
      ctx.fillStyle = '#f1f5f9'; ctx.beginPath(); ctx.roundRect(34, 82, 190, 180, 18); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.font = '700 22px "Segoe UI", sans-serif'; ctx.fillText('KONSEP', 68, 128);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(58, 152, 140, 18); ctx.fillRect(58, 184, 108, 18); ctx.fillRect(58, 216, 124, 18);
      ctx.fillStyle = '#3b82f6'; ctx.font = '800 34px "Segoe UI", sans-serif'; ctx.fillText('→', 236, 180);
      ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.roundRect(280, 82, 198, 180, 18); ctx.fill();
      ctx.fillStyle = '#93c5fd'; ctx.font = '800 20px "Segoe UI", sans-serif'; ctx.fillText('AFTER', 344, 122);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 66px "Segoe UI", sans-serif'; ctx.fillText('Aa', 336, 206);
      ctx.fillStyle = '#64748b'; ctx.font = '600 22px "Segoe UI", sans-serif';
      ctx.fillText('Tipografi     •     Warna     •     Desain', 74, 314);
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.48), new THREE.MeshBasicMaterial({ map: boardTex }));
    screen.position.set(0, 1.95, 0.068);
    easel.add(screen);
    g.add(easel);

    return {
      group: g,
      bg: '#f2eee7',
      fog: ['#f2eee7', 11, 22],
      lights: { hemi: [0xffffff, 0xd6d3cd, 1.2], key: [0xfff7eb, 1.5], fill: [0xdbeafe, 0.7], rim: [0x93c5fd, 0.3] },
      update: (t, lt) => {
        const pop = springPop(lt, 0.52, 9.5, 6.2);
        easel.position.x = lerp(2.1, 1.22, easeOutCubic(clamp(lt / 0.45, 0, 1)));
        easel.position.y = Math.sin(t * 1.4) * 0.025;
        easel.rotation.y = -0.12 + Math.sin(t * 0.9) * 0.04;
        pL.userData.foliage.rotation.z = Math.sin(t * 1.3) * 0.04;
        pL.scale.setScalar(1.06 * (0.88 + 0.12 * pop));
      },
    };
  }

  // 3. NIGHT CODING
  _buildNightCoding() {
    const g = buildStudioBackdrop({ wallColor: '#161f33', slatColor: '#1d2942', floorColor: '#111827', dark: true });
    const pL = buildVoxelPlant(0.95); pL.position.set(-2.15, 0, -1.7); g.add(pL);

    const desk = new THREE.Group();
    desk.position.set(0.95, 0, -1.35);

    const darkWood = toyMat('#543d2b', { roughness: 0.58 });
    const top = new THREE.Mesh(createRoundedBoxGeometry(3.2, 0.14, 1.1, 0.03, 2), darkWood);
    top.position.set(0, 0.96, 0); top.castShadow = true; top.receiveShadow = true;
    desk.add(top);

    for (const sx of [-1.35, 1.35]) {
      const leg = new THREE.Mesh(createRoundedBoxGeometry(0.14, 0.94, 0.14, 0.02, 2), toyMat('#1e293b', { roughness: 0.5 }));
      leg.position.set(sx, 0.47, 0);
      desk.add(leg);
    }

    const stand = new THREE.Mesh(createRoundedBoxGeometry(0.18, 0.38, 0.14, 0.02, 2), toyMat('#334155'));
    stand.position.set(0.25, 1.22, -0.05);
    desk.add(stand);

    const monBody = new THREE.Mesh(createRoundedBoxGeometry(2.15, 1.25, 0.10, 0.05, 3), toyMat('#0f172a', { roughness: 0.35 }));
    monBody.position.set(0.25, 1.88, -0.04); monBody.castShadow = true;
    desk.add(monBody);

    const monCanvas = document.createElement('canvas');
    monCanvas.width = 512; monCanvas.height = 288;
    const mctx = monCanvas.getContext('2d');
    const monTex = new THREE.CanvasTexture(monCanvas);
    monTex.colorSpace = THREE.SRGBColorSpace;

    const drawTimeline = (t) => {
      mctx.fillStyle = '#0f172a'; mctx.fillRect(0, 0, 512, 288);
      mctx.fillStyle = '#1e293b'; mctx.beginPath(); mctx.roundRect(18, 16, 220, 118, 10); mctx.fill();
      // Ikon preview berdenyut
      const r = 24 + Math.sin(t * 5) * 4;
      mctx.fillStyle = '#38bdf8'; mctx.beginPath(); mctx.arc(128, 75, r, 0, Math.PI * 2); mctx.fill();
      mctx.fillStyle = '#1e293b'; mctx.beginPath(); mctx.roundRect(252, 16, 242, 118, 10); mctx.fill();
      for (let i = 0; i < 4; i++) {
        mctx.fillStyle = i === (Math.floor(t * 2) % 4) ? '#34d399' : '#475569';
        mctx.beginPath(); mctx.roundRect(268, 32 + i * 24, 120 + (i * 22) % 80, 12, 5); mctx.fill();
      }
      const colors = ['#ec4899', '#38bdf8', '#facc15', '#4ade80'];
      const rows = [
        [[18, 110], [136, 95], [240, 145], [394, 100]],
        [[18, 165], [192, 130], [332, 160]],
        [[18, 84], [112, 140], [262, 115], [386, 108]],
        [[18, 220], [248, 246]],
      ];
      const px = 22 + ((t * 88) % 466);
      rows.forEach((rlist, ri) => {
        rlist.forEach(([x, w]) => {
          const hit = px >= x && px <= x + w;
          mctx.fillStyle = hit ? '#ffffff' : colors[ri];
          mctx.beginPath(); mctx.roundRect(x, 152 + ri * 30, w, 20, 6); mctx.fill();
        });
      });
      mctx.fillStyle = '#f8fafc'; mctx.fillRect(px, 144, 3, 136);
      monTex.needsUpdate = true;
    };
    drawTimeline(0);

    const monScr = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.10), new THREE.MeshBasicMaterial({ map: monTex }));
    monScr.position.set(0.25, 1.88, 0.016);
    desk.add(monScr);
    g.add(desk);

    const glowLight = new THREE.PointLight(0x38bdf8, 2.4, 8.5);
    glowLight.position.set(1.2, 2.2, -0.6);
    g.add(glowLight);

    return {
      group: g,
      bg: '#131b2e',
      fog: ['#131b2e', 9, 20],
      lights: { hemi: [0x93c5fd, 0x1e293b, 0.95], key: [0xfff4e0, 1.45], fill: [0x60a5fa, 0.8], rim: [0x38bdf8, 1.05] },
      update: (t, lt) => {
        drawTimeline(t);
        glowLight.intensity = 2.1 + Math.sin(t * 4.2) * 0.4;
        desk.position.x = lerp(1.8, 0.95, easeOutCubic(clamp(lt / 0.45, 0, 1)));
        pL.userData.foliage.rotation.z = Math.sin(t * 1.5) * 0.04;
      },
    };
  }

  // 4. CREATIVE BOARD
  _buildCreativeBoard() {
    const g = buildStudioBackdrop({ wallColor: '#f4f0ea', slatColor: '#e9e2d8', floorColor: '#e7e0d7' });
    const pL = buildVoxelPlant(1.12); pL.position.set(-2.35, 0, -1.75); g.add(pL);

    const board = new THREE.Group();
    board.position.set(0.68, 2.15, -1.55);

    const frame = new THREE.Mesh(createRoundedBoxGeometry(3.2, 2.2, 0.14, 0.08, 3), toyMat('#ffffff', { roughness: 0.45 }));
    frame.castShadow = true; frame.receiveShadow = true;
    board.add(frame);

    const bCan = document.createElement('canvas');
    bCan.width = 600; bCan.height = 412;
    const bctx = bCan.getContext('2d');
    const bTex = new THREE.CanvasTexture(bCan);
    bTex.colorSpace = THREE.SRGBColorSpace;

    const drawBoard = (t) => {
      bctx.fillStyle = '#ffffff'; bctx.fillRect(0, 0, 600, 412);
      bctx.fillStyle = '#fef08a'; bctx.beginPath(); bctx.roundRect(350, 28, 198, 52, 16); bctx.fill();
      bctx.fillStyle = '#1e293b'; bctx.font = '800 28px "Segoe UI", sans-serif'; bctx.fillText('Konten ✓', 388, 64);
      bctx.fillStyle = '#0f172a'; bctx.font = '800 54px "Segoe UI", sans-serif';
      bctx.fillText('Judul', 54, 152); bctx.fillText('Konten', 54, 214);
      const cols = ['#f87171', '#fbbf24', '#4ade80', '#60a5fa', '#a78bfa'];
      const activeIdx = Math.floor(t * 2.2) % cols.length;
      cols.forEach((c, i) => {
        const lift = i === activeIdx ? -10 : 0;
        bctx.fillStyle = c;
        bctx.beginPath(); bctx.roundRect(54 + i * 96, 260 + lift, 78, 78, 16); bctx.fill();
        if (i === activeIdx) {
          bctx.strokeStyle = '#0f172a'; bctx.lineWidth = 5; bctx.stroke();
        }
      });
      bTex.needsUpdate = true;
    };
    drawBoard(0);

    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.02), new THREE.MeshBasicMaterial({ map: bTex }));
    face.position.z = 0.076;
    board.add(face);
    g.add(board);

    return {
      group: g,
      bg: '#f2eee8',
      fog: ['#f2eee8', 11, 22],
      lights: { hemi: [0xffffff, 0xd6d3cd, 1.2], key: [0xfff6ea, 1.5], fill: [0xe0f2fe, 0.65], rim: [0xfde68a, 0.3] },
      update: (t, lt) => {
        drawBoard(t);
        const pop = springPop(lt, 0.5, 9.5, 6.2);
        board.scale.setScalar(0.88 + 0.12 * pop);
        pL.userData.foliage.rotation.z = Math.sin(t * 1.4) * 0.045;
      },
    };
  }

  // 5. PORTFOLIO STAND
  _buildPortfolioStand() {
    const g = buildStudioBackdrop({ wallColor: '#f4f0e8', slatColor: '#e9e2d6', floorColor: '#e7dfd4' });
    const pR = buildVoxelPlant(1.06); pR.position.set(2.38, 0, -1.9); g.add(pR);

    const stand = new THREE.Group();
    stand.position.set(0.95, 0, -1.38);

    const poleMat = toyMat('#1e293b', { roughness: 0.4, metalness: 0.35 });
    const pole = new THREE.Mesh(createRoundedBoxGeometry(0.11, 2.1, 0.11, 0.03, 2), poleMat);
    pole.position.y = 1.05; pole.castShadow = true;
    const base = new THREE.Mesh(createRoundedBoxGeometry(0.95, 0.08, 0.60, 0.03, 2), poleMat);
    base.position.y = 0.04;
    stand.add(pole, base);

    const frame = new THREE.Mesh(createRoundedBoxGeometry(2.55, 1.75, 0.12, 0.07, 3), toyMat('#ffffff', { roughness: 0.45 }));
    frame.position.y = 2.05; frame.castShadow = true;
    stand.add(frame);

    const tex = makeCanvasTex(512, 352, (ctx, W, H) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#0f172a'; ctx.font = '800 24px "Segoe UI", sans-serif';
      ctx.fillText('Portofolio Konten', 152, 42);
      const cards = [
        ['3D Intro', '#1e3a8a'], ['UI Motion', '#ea580c'], ['Studio 3D', '#0f766e'],
        ['Karaoke VO', '#4338ca'], ['Auto-Sync', '#d97706'], ['60fps MP4', '#0369a1'],
      ];
      cards.forEach(([lbl, col], i) => {
        const cx = 32 + (i % 3) * 154;
        const cy = 68 + Math.floor(i / 3) * 130;
        ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(cx, cy, 138, 86, 12); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.roundRect(cx + 12, cy + 14, 70, 14, 6); ctx.fill();
        ctx.beginPath(); ctx.roundRect(cx + 12, cy + 36, 110, 34, 8); ctx.fill();
        ctx.fillStyle = '#334155'; ctx.font = '700 17px "Segoe UI", sans-serif';
        ctx.fillText(lbl, cx + 18, cy + 110);
      });
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.58), new THREE.MeshBasicMaterial({ map: tex }));
    face.position.set(0, 2.05, 0.068);
    stand.add(face);
    g.add(stand);

    return {
      group: g,
      bg: '#f2ede5',
      fog: ['#f2ede5', 11, 22],
      lights: { hemi: [0xffffff, 0xd6d3cd, 1.2], key: [0xfff6e8, 1.5], fill: [0xe0f2fe, 0.65], rim: [0x93c5fd, 0.3] },
      update: (t, lt) => {
        stand.position.x = lerp(1.9, 0.95, easeOutCubic(clamp(lt / 0.46, 0, 1)));
        stand.rotation.y = Math.sin(t * 0.9) * 0.05;
        pR.userData.foliage.rotation.z = Math.cos(t * 1.3) * 0.045;
      },
    };
  }

  // 6. NIGHT CITY
  _buildNightCity() {
    const g = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), toyMat('#1b233b', { roughness: 0.52 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    g.add(floor);

    const skyTex = makeCanvasTex(512, 512, (ctx, W, H) => {
      const gr = ctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#0c1328'); gr.addColorStop(0.55, '#19264a'); gr.addColorStop(1, '#26365e');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    });
    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(28, 22), new THREE.MeshBasicMaterial({ map: skyTex }));
    skyPlane.position.set(0, 7, -10.5);
    g.add(skyPlane);

    const winTex = makeCanvasTex(256, 512, (ctx, W, H) => {
      ctx.fillStyle = '#151e36'; ctx.fillRect(0, 0, W, H);
      for (let r = 0; r < 24; r++) {
        for (let c = 0; c < 6; c++) {
          const hash = Math.sin(r * 19.3 + c * 47.1) * 43758.5453;
          const v = hash - Math.floor(hash);
          if (v > 0.42) {
            ctx.fillStyle = v > 0.80 ? '#fde68a' : v > 0.58 ? '#93c5fd' : '#cbd5e1';
            ctx.globalAlpha = 0.42 + (v - 0.42) * 0.52;
            ctx.fillRect(14 + c * 39, 14 + r * 20, 24, 11);
          }
        }
      }
      ctx.globalAlpha = 1;
    });
    const bldgMat = new THREE.MeshBasicMaterial({ map: winTex });
    [
      [-5.2, 4.4, -7.2, 2.2, 9.0, 1.8],
      [-2.7, 3.6, -6.5, 2.0, 7.2, 1.8],
      [-0.4, 5.1, -8.0, 2.6, 10.2, 2.0],
      [2.2, 4.2, -6.8, 2.1, 8.4, 1.8],
      [4.8, 4.9, -7.4, 2.4, 9.8, 2.0],
    ].forEach(([x, y, z, w, h, d]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bldgMat);
      b.position.set(x, y, z);
      g.add(b);
    });

    const bokehTex = makeCanvasTex(128, 128, (ctx) => {
      const gr = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
      gr.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
      gr.addColorStop(0.5, 'rgba(96, 165, 250, 0.25)');
      gr.addColorStop(1, 'rgba(96, 165, 250, 0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, 128, 128);
    });
    const bokehMat = new THREE.MeshBasicMaterial({ map: bokehTex, transparent: true, depthWrite: false });
    const orbs = [];
    for (let i = 0; i < 16; i++) {
      const sz = 0.5 + (i % 4) * 0.30;
      const orb = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), bokehMat);
      const bx = ((i * 1.73) % 8.4) - 4.2;
      const by = 1.2 + ((i * 1.37) % 5.6);
      orb.position.set(bx, by, -4.3 - (i % 3) * 0.85);
      g.add(orb);
      orbs.push({ orb, bx, by, phase: i * 0.85 });
    }

    return {
      group: g,
      bg: '#131d36',
      fog: ['#172240', 10, 24],
      lights: { hemi: [0xbfdbfe, 0x1e293b, 1.05], key: [0xfff5e6, 1.5], fill: [0x818cf8, 0.72], rim: [0x60a5fa, 0.95] },
      update: (t, _lt, _props, speech = 0) => {
        orbs.forEach(o => {
          o.orb.position.y = o.by + Math.sin(t * 0.75 + o.phase) * 0.24;
          o.orb.position.x = o.bx + Math.cos(t * 0.45 + o.phase) * 0.15;
          o.orb.scale.setScalar(1.0 + speech * 0.14 * (0.5 + 0.5 * Math.sin(t * 2.2 + o.phase)));
        });
      },
    };
  }

  // 7. DASHBOARD DESK (Balok kaca 3D reaktif suara!)
  _buildDashboardDesk() {
    const g = buildStudioBackdrop({ wallColor: '#f3f1ec', slatColor: '#e8e4dc', floorColor: '#e4e0d8' });
    const pL = buildVoxelPlant(1.06); pL.position.set(-2.35, 0, -1.75); g.add(pL);

    const board = new THREE.Group();
    board.position.set(1.15, 2.38, -1.75);
    const frame = new THREE.Mesh(createRoundedBoxGeometry(2.2, 2.45, 0.12, 0.08, 3), toyMat('#ffffff', { roughness: 0.42 }));
    frame.castShadow = true;
    board.add(frame);

    const bTex = makeCanvasTex(440, 490, (ctx, W, H) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      const rows = [
        ['1', 'Auto-Sync VO', '#60a5fa'],
        ['2', 'Lip-Sync 3D', '#34d399'],
        ['3', 'UI Glass Overlay', '#fbbf24'],
        ['4', 'Render 60fps', '#a78bfa'],
      ];
      rows.forEach(([num, label, col], i) => {
        const y = 46 + i * 104;
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(26, y, 388, 82, 16); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(42, y + 19, 44, 44, 12); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = '800 26px "Segoe UI", sans-serif'; ctx.fillText(num, 57, y + 51);
        ctx.fillStyle = '#1e293b'; ctx.font = '700 26px "Segoe UI", sans-serif'; ctx.fillText(label, 104, y + 51);
      });
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 2.28), new THREE.MeshBasicMaterial({ map: bTex }));
    face.position.z = 0.068;
    board.add(face);
    g.add(board);

    const desk = new THREE.Group();
    desk.position.set(1.18, 0, -0.82);
    const top = new THREE.Mesh(createRoundedBoxGeometry(2.45, 0.14, 0.95, 0.03, 2), toyMat('#deb887', { roughness: 0.55 }));
    top.position.y = 0.92; top.castShadow = true; top.receiveShadow = true;
    desk.add(top);
    for (const sx of [-1.05, 1.05]) {
      const leg = new THREE.Mesh(createRoundedBoxGeometry(0.12, 0.90, 0.12, 0.02, 2), toyMat('#334155'));
      leg.position.set(sx, 0.45, 0);
      desk.add(leg);
    }

    const barColors = ['#86efac', '#fde047', '#93c5fd'];
    const bars = barColors.map((col, i) => {
      const m = new THREE.Mesh(
        createRoundedBoxGeometry(0.56, 0.72, 0.56, 0.07, 3),
        toyMat(col, { roughness: 0.22, transparent: true, opacity: 0.90, emissive: col, emissiveIntensity: 0.12 })
      );
      m.position.set(-0.66 + i * 0.66, 1.35, 0);
      m.castShadow = true;
      desk.add(m);
      return m;
    });
    g.add(desk);

    return {
      group: g,
      bg: '#f1efe9',
      fog: ['#f1efe9', 11, 22],
      lights: { hemi: [0xffffff, 0xd6d3cd, 1.2], key: [0xfff8ed, 1.5], fill: [0xe0f2fe, 0.65], rim: [0x93c5fd, 0.35] },
      update: (t, lt, _props, speech = 0) => {
        bars.forEach((b, i) => {
          const sy = 0.84 + 0.28 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.15)) + speech * 0.18;
          b.scale.y = sy;
          b.position.y = 0.99 + 0.36 * sy;
        });
        pL.userData.foliage.rotation.z = Math.sin(t * 1.1) * 0.03;
      },
    };
  }

  // 8. TABLET SHOWCASE (Dengan efek kilau kaca beranimasi!)
  _buildTabletShowcase() {
    const g = buildStudioBackdrop({ wallColor: '#f5f2ec', slatColor: '#ece7de', floorColor: '#ebe6de' });

    const tabletGroup = new THREE.Group();
    tabletGroup.position.set(0.24, 3.05, 0.85);

    const bezelMat = toyMat('#1e293b', { roughness: 0.28, metalness: 0.48 });
    const body = new THREE.Mesh(createRoundedBoxGeometry(2.92, 3.85, 0.16, 0.12, 4), bezelMat);
    body.castShadow = true; body.receiveShadow = true;
    tabletGroup.add(body);

    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 640; screenCanvas.height = 860;
    const sctx = screenCanvas.getContext('2d');
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = 4;

    const renderTabletCover = (t, props = {}) => {
      const title = props.tabletTitle || 'BIKIN VIDEO 3D MOTION\nGRAPHICS DENGAN AI';
      const pill = props.tabletPill || 'DARI NOL SAMPAI JADI • TANPA NGODING';
      const footer = props.tabletFooter || 'SKILL SIAP PAKAI • AUTO-SYNC VO & 60FPS';
      const W = 640, H = 860;
      const gr = sctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#0f2347'); gr.addColorStop(0.55, '#193b70'); gr.addColorStop(1, '#0f172a');
      sctx.fillStyle = gr; sctx.fillRect(0, 0, W, H);

      sctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'; sctx.lineWidth = 1;
      for (let x = 0; x < W; x += 48) { sctx.beginPath(); sctx.moveTo(x, 0); sctx.lineTo(x, H); sctx.stroke(); }
      for (let y = 0; y < H; y += 48) { sctx.beginPath(); sctx.moveTo(0, y); sctx.lineTo(W, y); sctx.stroke(); }

      sctx.fillStyle = 'rgba(255,255,255,0.14)'; sctx.beginPath(); sctx.roundRect(44, 44, 210, 42, 21); sctx.fill();
      sctx.fillStyle = '#e2e8f0'; sctx.font = '700 20px "Segoe UI", sans-serif'; sctx.fillText('NEVAN MOTION 3D', 66, 72);

      sctx.fillStyle = '#ffffff'; sctx.font = '900 42px "Segoe UI", sans-serif';
      title.split('\n').forEach((ln, idx) => sctx.fillText(ln, 44, 152 + idx * 52));

      sctx.fillStyle = '#facc15'; sctx.beginPath(); sctx.roundRect(44, 232, 552, 46, 12); sctx.fill();
      sctx.fillStyle = '#0f172a'; sctx.font = '800 21px "Segoe UI", sans-serif'; sctx.fillText(pill, 66, 263);

      const cardLabels = Array.isArray(props.tabletCards) && props.tabletCards.length === 3
        ? props.tabletCards
        : ['Setup AI', this.motionOnly ? '3D Motion' : '3D Chibi', '60fps MP4'];
      const cards = [
        { x: 46, y: 342, w: 162, h: 310, bg: '#1e293b', head: '#38bdf8', txt: cardLabels[0] },
        { x: 230, y: 314, w: 180, h: 356, bg: '#f8fafc', head: '#2563eb', txt: cardLabels[1] },
        { x: 432, y: 342, w: 162, h: 310, bg: '#1e1b4b', head: '#a855f7', txt: cardLabels[2] },
      ];
      cards.forEach((c, ci) => {
        const bob = Math.sin(t * 3.0 + ci * 1.1) * 7;
        sctx.fillStyle = c.bg; sctx.beginPath(); sctx.roundRect(c.x, c.y + bob, c.w, c.h, 22); sctx.fill();
        sctx.strokeStyle = ci === 1 ? '#facc15' : 'rgba(255,255,255,0.28)'; sctx.lineWidth = ci === 1 ? 5 : 2; sctx.stroke();
        sctx.fillStyle = c.head; sctx.beginPath(); sctx.roundRect(c.x + 16, c.y + 22 + bob, c.w - 32, 88, 14); sctx.fill();
        if (this.motionOnly && ci === 1) {
          // Ikon layer motion graphic 3D geometris (bukan siluet chibi)
          sctx.fillStyle = '#dbeafe';
          sctx.beginPath(); sctx.roundRect(c.x + 28, c.y + 132 + bob, c.w - 56, 36, 10); sctx.fill();
          sctx.fillStyle = '#93c5fd';
          sctx.beginPath(); sctx.roundRect(c.x + 28, c.y + 180 + bob, c.w - 80, 24, 8); sctx.fill();
          sctx.fillStyle = '#38bdf8';
          sctx.beginPath(); sctx.roundRect(c.x + 28, c.y + 216 + bob, c.w - 56, 44, 12); sctx.fill();
        } else {
          sctx.fillStyle = ci === 1 ? '#f2cdb0' : 'rgba(255,255,255,0.24)';
          sctx.beginPath(); sctx.roundRect(c.x + c.w / 2 - 32, c.y + 138 + bob, 64, 58, 12); sctx.fill();
          sctx.fillStyle = ci === 1 ? '#3b5d85' : 'rgba(255,255,255,0.16)';
          sctx.beginPath(); sctx.roundRect(c.x + c.w / 2 - 26, c.y + 202 + bob, 52, 54, 10); sctx.fill();
        }
        sctx.fillStyle = ci === 1 ? '#0f172a' : '#e2e8f0'; sctx.font = '800 20px "Segoe UI", sans-serif';
        sctx.fillText(c.txt, c.x + 28, c.y + c.h - 24 + bob);
      });

      sctx.fillStyle = '#facc15'; sctx.beginPath(); sctx.roundRect(44, 738, 552, 64, 16); sctx.fill();
      sctx.fillStyle = '#0f172a'; sctx.font = '800 22px "Segoe UI", sans-serif'; sctx.fillText(footer, 68, 778);

      // Sapuan kilau diagonal mengilap melintasi kaca tablet!
      const sweep = ((t * 0.55) % 1.4) - 0.2;
      const sx = sweep * (W + 400) - 200;
      const shine = sctx.createLinearGradient(sx, 0, sx + 160, 260);
      shine.addColorStop(0, 'rgba(255,255,255,0)');
      shine.addColorStop(0.5, 'rgba(255,255,255,0.14)');
      shine.addColorStop(1, 'rgba(255,255,255,0)');
      sctx.fillStyle = shine;
      sctx.fillRect(0, 0, W, H);

      screenTex.needsUpdate = true;
    };
    renderTabletCover(0);

    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.68, 3.60), new THREE.MeshBasicMaterial({ map: screenTex }));
    screenMesh.position.z = 0.086;
    tabletGroup.add(screenMesh);
    g.add(tabletGroup);

    return {
      group: g,
      bg: '#f2efe9',
      fog: ['#f2efe9', 12, 24],
      lights: { hemi: [0xffffff, 0xd6d3cd, 1.25], key: [0xfff8ed, 1.55], fill: [0xe0f2fe, 0.72], rim: [0x93c5fd, 0.4] },
      update: (t, lt, props) => {
        renderTabletCover(t, props);
        const p = springPop(lt, 0.58, 9.5, 6.0);
        if (this.motionOnly) {
          tabletGroup.scale.setScalar(0.62 + 0.22 * p);
          tabletGroup.position.x = lerp(1.10, 0.0, easeOutCubic(clamp(lt / 0.55, 0, 1)));
          tabletGroup.position.y = 2.98 + Math.sin(t * 2.0) * 0.05;
          tabletGroup.rotation.y = lerp(-0.34, 0.0, easeOutCubic(clamp(lt / 0.65, 0, 1))) + Math.sin(t * 1.35) * 0.065;
          tabletGroup.rotation.x = Math.sin(t * 1.1) * 0.022;
          tabletGroup.rotation.z = Math.cos(t * 1.15) * 0.016;
        } else {
          tabletGroup.scale.setScalar(0.72 + 0.28 * p);
          tabletGroup.position.x = lerp(1.6, 0.22, easeOutCubic(clamp(lt / 0.55, 0, 1)));
          tabletGroup.position.y = 3.12 + Math.sin(t * 2.2) * 0.06;
          tabletGroup.rotation.y = lerp(-0.42, -0.05, easeOutCubic(clamp(lt / 0.65, 0, 1))) + Math.sin(t * 1.5) * 0.04;
          tabletGroup.rotation.z = Math.cos(t * 1.2) * 0.015;
        }
      },
    };
  }

  // 9. SKY CITY CTA (Gedung Kaca 3D + Awan Voxel Melayang!)
  _buildSkyCityCTA() {
    const g = new THREE.Group();
    const skyTex = makeCanvasTex(512, 512, (ctx, W, H) => {
      const gr = ctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#7dd3fc'); gr.addColorStop(0.5, '#dbeafe'); gr.addColorStop(1, '#f1f5f9');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), new THREE.MeshBasicMaterial({ map: skyTex }));
    sky.position.set(0, 7, -11);
    g.add(sky);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 20), toyMat('#e2e8f0', { roughness: 0.65 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    g.add(floor);

    const glassTex = makeCanvasTex(256, 512, (ctx, W, H) => {
      const gr = ctx.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, '#6aa3db'); gr.addColorStop(1, '#4b7eb5');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.30)';
      for (let r = 0; r < 18; r++) {
        for (let c = 0; c < 5; c++) {
          ctx.fillRect(14 + c * 46, 14 + r * 26, 32, 16);
        }
      }
    });
    const glassMat = new THREE.MeshStandardMaterial({ map: glassTex, roughness: 0.25, metalness: 0.2 });

    const towerMeshes = [
      [-4.6, 4.2, -6.2, 2.0, 8.4, 2.0],
      [-2.6, 3.1, -5.2, 1.7, 6.2, 1.7],
      [2.6, 3.6, -5.0, 1.8, 7.2, 1.8],
      [4.5, 4.8, -6.4, 2.2, 9.6, 2.2],
      [0.2, 2.5, -7.2, 2.4, 5.0, 2.0],
    ].map(([x, y, z, w, h, d]) => {
      const m = new THREE.Mesh(createRoundedBoxGeometry(w, h, d, 0.08, 2), glassMat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
      g.add(m);
      return { m, baseY: y };
    });

    // Awan voxel putih empuk melayang pelan di langit
    const c1 = buildVoxelCloud(1.1); c1.position.set(-2.4, 6.4, -8.2); g.add(c1);
    const c2 = buildVoxelCloud(0.95); c2.position.set(2.3, 5.7, -8.6); g.add(c2);

    return {
      group: g,
      bg: '#cfe6ff',
      fog: ['#dbeafe', 11, 24],
      lights: { hemi: [0xffffff, 0xbfdbfe, 1.3], key: [0xfffbeb, 1.65], fill: [0x93c5fd, 0.72], rim: [0xffffff, 0.5] },
      update: (t, lt) => {
        const rise = easeOutCubic(clamp(lt / 0.6, 0, 1));
        towerMeshes.forEach((tm, i) => {
          tm.m.position.y = tm.baseY - (1 - rise) * (1.4 + i * 0.28);
        });
        c1.position.x = -2.4 + Math.sin(t * 0.35) * 0.65;
        c2.position.x = 2.3 + Math.cos(t * 0.3) * 0.55;
      },
    };
  }

  activate(envName, t, lt, envProps = {}, speech = 0) {
    const key = this.envs[envName] ? envName : 'studioDesk';
    if (this.activeKey !== key) {
      Object.entries(this.envs).forEach(([k, v]) => {
        v.group.visible = (k === key);
      });
      const env = this.envs[key];
      this.scene.background = new THREE.Color(env.bg);
      this.scene.fog = new THREE.Fog(env.fog[0], env.fog[1], env.fog[2]);

      const L = env.lights;
      this.hemiLight.color.setHex(L.hemi[0]);
      this.hemiLight.groundColor.setHex(L.hemi[1]);
      this.hemiLight.intensity = L.hemi[2];
      this.keyLight.color.setHex(L.key[0]);
      this.keyLight.intensity = L.key[1];
      this.fillLight.color.setHex(L.fill[0]);
      this.fillLight.intensity = L.fill[1];
      this.rimLight.color.setHex(L.rim[0]);
      this.rimLight.intensity = L.rim[1];

      this.activeKey = key;
    }
    this.envs[key].update(t, lt, envProps, speech);

    // Aksen geometris 3D melayang halus saat mode motion-only aktif
    if (this.motionAccentGroup) {
      const showAccents = this.motionOnly && key !== 'tabletShowcase';
      this.motionAccentGroup.visible = showAccents;
      if (showAccents) {
        const isDark = key === 'nightCoding' || key === 'nightCity';
        const enter = easeOutCubic(clamp(lt / 0.65, 0, 1));
        this._motionAccents.forEach((a) => {
          a.m.position.x = a.basePos[0] + Math.sin(t * a.spd + a.phase) * 0.16;
          a.m.position.y = a.basePos[1] + Math.cos(t * a.spd * 0.9 + a.phase) * 0.20;
          a.m.rotation.x = t * a.spd * 0.65 + a.phase;
          a.m.rotation.y = t * a.spd * 0.85 + a.phase;
          const sc = a.baseScale * (0.75 + 0.25 * enter) * (1 + speech * 0.07);
          a.m.scale.setScalar(sc);
          a.mat.emissiveIntensity = isDark ? 0.42 : 0.12;
          a.mat.opacity = isDark ? 0.88 : 0.58;
        });
      }
    }
  }
}
