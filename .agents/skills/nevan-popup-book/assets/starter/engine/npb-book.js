/* ============================================================================
   NEVAN POP-UP BOOK 3D v1.0 — engine/npb-book.js
   Panggung Buku Pop-Up 3D Lengkap di Atas Meja Kayu:
     - Meja kayu gelap hangat + dasar buku tebal berlapis kertas & lipatan spine
     - Halaman lantai (ground page) + halaman langit berdiri miring (backdrop page)
     - Mesh lembaran kertas 3D MELENGKUNG (vertex deformation real-time) saat balik halaman 180°!
     - Sistem cuaca 3D (hujan miring deterministik, badai petir, kunang-kunang/debu)
     - Sistem cahaya lentera dinamis + efek lampu padam dramatis (`lightsOutAt`)
   ============================================================================ */
import * as THREE from '/vendor/three/build/three.module.min.js';
import {
  clamp,
  lerp,
  smoothstep,
  easeOutCubic,
  easeInOutCubic,
  cardstockPop,
  cardstockFoldDown,
  mulberry32,
  applyPaperGrain,
  makeCanvasTexture,
} from './npb-core.js';
import { createPaperCutout } from './npb-cutouts.js';

const BOOK_W = 11.4;
const BOOK_D = 6.2;
const BACKDROP_H = 5.1;

const MOOD_PRESETS = {
  night: {
    bg: '#101214',
    skyTop: '#161b22',
    skyBot: '#293038',
    floorA: '#7a705b',
    floorB: '#625947',
    moon: true,
    stars: true,
    hemi: [0xcbd5e1, 0x3b352c, 0.72],
    key: [0xfff0d4, 1.05],
    fill: [0x6b84a6, 0.45],
  },
  day: {
    bg: '#1e1b15',
    skyTop: '#9cb5b0',
    skyBot: '#d9d3be',
    floorA: '#bfb28e',
    floorB: '#a89b78',
    sun: true,
    clouds: true,
    hemi: [0xfff8eb, 0x7c7058, 1.15],
    key: [0xfff3d6, 1.55],
    fill: [0xbcd4d8, 0.55],
  },
  rain: {
    bg: '#0d1218',
    skyTop: '#182433',
    skyBot: '#2c3d50',
    floorA: '#4c565c',
    floorB: '#3a4348',
    stormClouds: true,
    hemi: [0xc2d6ec, 0x343f48, 1.06],
    key: [0xdcebfb, 1.18],
    fill: [0x7b98b8, 0.66],
  },
  sunset: {
    bg: '#191311',
    skyTop: '#4a3548',
    skyBot: '#d88c5a',
    floorA: '#a68c6a',
    floorB: '#8a7254',
    sun: true,
    clouds: true,
    hemi: [0xffdfc2, 0x5c4438, 1.0],
    key: [0xffc482, 1.42],
    fill: [0x8b6c94, 0.50],
  },
  warmStudio: {
    bg: '#1c1813',
    skyTop: '#c4bcae',
    skyBot: '#e8e0cf',
    floorA: '#d4c9b2',
    floorB: '#bfb39b',
    clouds: true,
    hemi: [0xfffbf2, 0x8f836d, 1.22],
    key: [0xfff6e5, 1.52],
    fill: [0xdbe5ec, 0.55],
  },
};

function makeWoodDeskTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#251e16';
    ctx.fillRect(0, 0, w, h);
    const rnd = mulberry32(99);
    for (let y = 0; y < h; y += 3) {
      const shade = 28 + Math.floor(rnd() * 14);
      ctx.fillStyle = `rgb(${shade + 10}, ${shade + 4}, ${shade - 4})`;
      ctx.fillRect(0, y, w, 3);
    }
    ctx.strokeStyle = 'rgba(10, 7, 4, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const yy = i * 86 + 20;
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke();
    }
  });
}

function makeGroundPageTexture(preset, seed = 10) {
  return makeCanvasTexture(1024, 512, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, preset.floorB);
    gr.addColorStop(0.55, preset.floorA);
    gr.addColorStop(1, preset.floorB);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);

    // Lipatan tengah buku (center spine crease) vertikal tepat di tengah!
    const sp = ctx.createLinearGradient(w * 0.47, 0, w * 0.53, 0);
    sp.addColorStop(0, 'rgba(0,0,0,0)');
    sp.addColorStop(0.42, 'rgba(20,14,8,0.22)');
    sp.addColorStop(0.50, 'rgba(12,8,4,0.34)');
    sp.addColorStop(0.58, 'rgba(255,248,232,0.12)');
    sp.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sp;
    ctx.fillRect(w * 0.46, 0, w * 0.08, h);

    // Tepi putih tipis pinggiran halaman kertas
    ctx.strokeStyle = '#efe9dc';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    applyPaperGrain(ctx, w, h, 0.06, seed);
  });
}

function makeBackdropSkyTexture(preset, pageCfg = {}, seed = 20) {
  return makeCanvasTexture(1024, 512, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, pageCfg.skyTop || preset.skyTop);
    gr.addColorStop(1, pageCfg.skyBot || preset.skyBot);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);

    const rnd = mulberry32(seed);
    if (preset.stars || pageCfg.stars) {
      for (let i = 0; i < 110; i++) {
        const sx = 28 + rnd() * (w - 56);
        const sy = 24 + rnd() * (h * 0.72);
        const r = 1.2 + rnd() * 2.4;
        ctx.fillStyle = `rgba(248, 244, 224, ${(0.35 + rnd() * 0.6).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      }
    }

    if (preset.moon || pageCfg.moon) {
      ctx.save();
      ctx.fillStyle = '#efe5be';
      ctx.beginPath(); ctx.arc(w * 0.77, h * 0.19, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pageCfg.skyTop || preset.skyTop;
      ctx.beginPath(); ctx.arc(w * 0.785, h * 0.175, 29, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    if (preset.sun || pageCfg.sun) {
      ctx.fillStyle = '#e7cf85';
      ctx.beginPath(); ctx.arc(w * 0.77, h * 0.19, 44, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f3ede0';
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    if (preset.clouds || preset.stormClouds || pageCfg.clouds) {
      const cCol = preset.stormClouds ? '#2d3b4d' : '#dfd8c7';
      const drawCloud = (cx, cy, s) => {
        ctx.fillStyle = cCol;
        ctx.beginPath();
        ctx.arc(cx, cy, 26 * s, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(cx + 26 * s, cy - 12 * s, 30 * s, Math.PI, 0);
        ctx.arc(cx + 58 * s, cy, 24 * s, Math.PI * 1.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();
        if (!preset.stormClouds) {
          ctx.strokeStyle = '#f2ede2';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      };
      drawCloud(w * 0.65, h * 0.24, 1.15);
      drawCloud(w * 0.16, h * 0.28, 0.95);
      if (preset.stormClouds) drawCloud(w * 0.42, h * 0.18, 1.35);
    }

    // Lipatan vertikal tengah di latar langit
    const sp = ctx.createLinearGradient(w * 0.48, 0, w * 0.52, 0);
    sp.addColorStop(0, 'rgba(0,0,0,0)');
    sp.addColorStop(0.5, 'rgba(0,0,0,0.22)');
    sp.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sp;
    ctx.fillRect(w * 0.47, 0, w * 0.06, h);

    // Tepi kertas putih gading
    ctx.strokeStyle = '#efe9dc';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    applyPaperGrain(ctx, w, h, 0.055, seed + 7);
  });
}

function makeTurnSheetTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#c8bca2');
    gr.addColorStop(0.18, '#e3d8c1');
    gr.addColorStop(0.82, '#ebe2ce');
    gr.addColorStop(1, '#d5c9b0');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5f0e4';
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    applyPaperGrain(ctx, w, h, 0.065, 314);
  });
}

export class PopUpBookStage {
  constructor(scene, renderer, pages = []) {
    this.scene = scene;
    this.renderer = renderer;
    this.pages = pages;
    this.pageNodes = [];
    this.activePageIdx = -1;

    this._setupLights();
    this._buildTableAndBookBase();
    this._buildTurningPageMesh();
    this._buildWeatherLayer();
    this._buildAllPages();
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xfff5e0, 0x453b2f, 1.0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1d6, 1.35);
    this.keyLight.position.set(3.8, 9.5, 6.2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 28;
    this.keyLight.shadow.camera.left = -8.5;
    this.keyLight.shadow.camera.right = 8.5;
    this.keyLight.shadow.camera.top = 7.5;
    this.keyLight.shadow.camera.bottom = -5.5;
    this.keyLight.shadow.bias = -0.0006;
    this.keyLight.shadow.radius = 3.5;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0x9cb8d4, 0.48);
    this.fillLight.position.set(-6.0, 5.2, 4.5);
    this.scene.add(this.fillLight);
  }

  _buildTableAndBookBase() {
    // 1. Meja kayu gelap
    const deskMat = new THREE.MeshStandardMaterial({
      map: makeWoodDeskTexture(),
      roughness: 0.85,
      metalness: 0.04,
    });
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(42, 32), deskMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.set(0, -0.34, 0);
    desk.receiveShadow = true;
    this.scene.add(desk);

    // 2. Sampul luar hardcover buku (kulit cokelat tua)
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_W + 0.56, 0.14, BOOK_D + 0.48),
      new THREE.MeshStandardMaterial({ color: '#382a1e', roughness: 0.78 })
    );
    cover.position.set(0, -0.26, 0);
    cover.castShadow = true;
    cover.receiveShadow = true;
    this.scene.add(cover);

    // 3. Tumpukan tepi lembaran kertas di bawah halaman aktif
    const stack = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_W + 0.12, 0.20, BOOK_D + 0.10),
      new THREE.MeshStandardMaterial({ color: '#dcd2bd', roughness: 0.90 })
    );
    stack.position.set(0, -0.10, 0);
    stack.castShadow = true;
    stack.receiveShadow = true;
    this.scene.add(stack);

    // 4. Halaman dasar (ground page) & halaman latar berdiri (backdrop page)
    this.groundMat = new THREE.MeshStandardMaterial({ roughness: 0.90, metalness: 0.0 });
    this.groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(BOOK_W, BOOK_D), this.groundMat);
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.set(0, 0.005, 0);
    this.groundMesh.receiveShadow = true;
    this.scene.add(this.groundMesh);

    this.backdropPivot = new THREE.Group();
    this.backdropPivot.position.set(0, 0.005, -BOOK_D * 0.5 + 0.05);
    this.backdropPivot.rotation.x = -0.16; // sedikit miring ke belakang seperti buku terbuka nyata!
    this.backdropMat = new THREE.MeshStandardMaterial({ roughness: 0.90, metalness: 0.0, side: THREE.DoubleSide });
    this.backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(BOOK_W, BACKDROP_H), this.backdropMat);
    this.backdropMesh.position.set(0, BACKDROP_H * 0.5, 0);
    this.backdropMesh.receiveShadow = true;
    this.backdropMesh.castShadow = true;
    this.backdropPivot.add(this.backdropMesh);
    this.scene.add(this.backdropPivot);
  }

  _buildTurningPageMesh() {
    // Lembar kertas 3D melengkung (subdivided mesh) untuk animasi balik halaman nyata 180°!
    const halfW = BOOK_W * 0.5;
    const segX = 28;
    const segZ = 8;
    const geo = new THREE.PlaneGeometry(halfW, BOOK_D, segX, segZ);
    const sheetTex = makeTurnSheetTexture();
    const mat = new THREE.MeshStandardMaterial({
      map: sheetTex,
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    this.turnGeo = geo;
    this.turnMesh = new THREE.Mesh(geo, mat);
    this.turnMesh.castShadow = true;
    this.turnMesh.receiveShadow = true;
    this.turnMesh.visible = false;
    this.scene.add(this.turnMesh);

    // Simpan koordinat dasar (u = 0..1 dari spine ke tepi luar, z = -BOOK_D/2..+BOOK_D/2)
    const pos = geo.attributes.position;
    this._turnBase = [];
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i); // -halfW/2 .. +halfW/2
      const ly = pos.getY(i); // -BOOK_D/2 .. +BOOK_D/2
      const u = (lx + halfW * 0.5) / halfW; // 0 di lipatan tengah -> 1 di tepi kanan
      this._turnBase.push({ u, z: -ly, halfW });
    }
  }

  _updateTurningPage(flipP) {
    if (flipP <= 0.002 || flipP >= 0.998) {
      this.turnMesh.visible = false;
      return;
    }
    this.turnMesh.visible = true;
    const ease = easeInOutCubic(flipP);
    const archSin = Math.sin(ease * Math.PI);
    const baseTheta = ease * Math.PI; // 0 (kanan rata) -> PI/2 (tegak) -> PI (kiri rata)

    const pos = this.turnGeo.attributes.position;
    for (let i = 0; i < this._turnBase.length; i++) {
      const { u, z, halfW } = this._turnBase[i];
      // Tepi luar kertas tertinggal sedikit melengkung di belakang sudut engsel (curl alami kertas!)
      const localTheta = clamp(baseTheta - archSin * 0.44 * (u * u), 0, Math.PI);
      const r = u * halfW;
      const wx = Math.cos(localTheta) * r;
      const curlLift = archSin * Math.sin(u * Math.PI) * 0.62;
      const wy = Math.max(0.03, Math.sin(localTheta) * r + curlLift);
      pos.setXYZ(i, wx, wy, z);
    }
    pos.needsUpdate = true;
    this.turnGeo.computeVertexNormals();
  }

  _buildWeatherLayer() {
    // 1. Garis hujan miring deterministik (140 tetes tajam!)
    const rainCount = 140;
    const rnd = mulberry32(2026);
    this._rainDrops = [];
    const rainVerts = new Float32Array(rainCount * 6);
    for (let i = 0; i < rainCount; i++) {
      this._rainDrops.push({
        x: (rnd() - 0.5) * 12.2,
        y0: rnd() * 6.4,
        z: -2.6 + rnd() * 5.6,
        spd: 6.2 + rnd() * 3.8,
        len: 0.36 + rnd() * 0.32,
      });
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainVerts, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.48,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.rainLines.visible = false;
    this.scene.add(this.rainLines);

    // 2. Partikel debu hangat / kunang-kunang
    const moteCount = 42;
    const moteVerts = new Float32Array(moteCount * 3);
    this._motes = [];
    for (let i = 0; i < moteCount; i++) {
      this._motes.push({
        x: (rnd() - 0.5) * 10.4,
        y: 0.4 + rnd() * 3.8,
        z: -2.4 + rnd() * 4.6,
        ph: rnd() * Math.PI * 2,
        spd: 0.45 + rnd() * 0.6,
      });
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(moteVerts, 3));
    this.motePoints = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: 0xffe49e, size: 0.08, transparent: true, opacity: 0.55 })
    );
    this.motePoints.visible = false;
    this.scene.add(this.motePoints);
  }

  _updateWeather(weather, t) {
    const isRain = weather === 'rain' || weather === 'storm';
    this.rainLines.visible = isRain;
    if (isRain) {
      const pos = this.rainLines.geometry.attributes.position;
      for (let i = 0; i < this._rainDrops.length; i++) {
        const d = this._rainDrops[i];
        const y = 6.2 - ((d.y0 + t * d.spd) % 6.4);
        const tiltX = 0.18 * d.len;
        pos.setXYZ(i * 2, d.x + tiltX, y + d.len, d.z);
        pos.setXYZ(i * 2 + 1, d.x, y, d.z);
      }
      pos.needsUpdate = true;
    }

    const showMotes = weather === 'fireflies' || weather === 'dust';
    this.motePoints.visible = showMotes;
    if (showMotes) {
      const pos = this.motePoints.geometry.attributes.position;
      for (let i = 0; i < this._motes.length; i++) {
        const m = this._motes[i];
        pos.setXYZ(
          i,
          m.x + Math.sin(t * m.spd + m.ph) * 0.22,
          m.y + Math.cos(t * m.spd * 0.8 + m.ph) * 0.16,
          m.z
        );
      }
      pos.needsUpdate = true;
    }
  }

  _buildAllPages() {
    this.pageNodes = this.pages.map((pg, idx) => {
      const preset = MOOD_PRESETS[pg.mood] || MOOD_PRESETS.day;
      const group = new THREE.Group();
      group.visible = false;

      const cutouts = (pg.cutouts || []).map((co) => {
        const item = createPaperCutout(co);
        group.add(item.hinge);
        return item;
      });

      this.scene.add(group);
      return {
        page: pg,
        preset,
        group,
        cutouts,
        groundTex: makeGroundPageTexture(preset, 100 + idx * 17),
        skyTex: makeBackdropSkyTexture(preset, pg, 200 + idx * 29),
      };
    });
  }

  update(t, turnState) {
    const idx = clamp(turnState.displayIdx, 0, Math.max(0, this.pageNodes.length - 1));
    const node = this.pageNodes[idx];
    if (!node) return;

    // Ganti halaman aktif + tekstur lantai & latar langit kertasnya
    if (this.activePageIdx !== idx) {
      this.pageNodes.forEach((n, i) => { n.group.visible = (i === idx); });
      this.groundMat.map = node.groundTex;
      this.groundMat.needsUpdate = true;
      this.backdropMat.map = node.skyTex;
      this.backdropMat.needsUpdate = true;
      this.scene.background = new THREE.Color(node.preset.bg);
      this.scene.fog = new THREE.Fog(node.preset.bg, 16, 36);
      this.activePageIdx = idx;
    }

    const pg = node.page;
    const lt = Math.max(0, t - Number(pg.start || 0));

    // Efek dramatis lampu/lentera padam (`lightsOutAt`)!
    let darkRatio = 0;
    if (pg.lightsOutAt != null) {
      darkRatio = smoothstep(Number(pg.lightsOutAt) - 0.05, Number(pg.lightsOutAt) + 0.45, lt);
    }

    // Efek kilatan petir halus pada cuaca `storm`
    let flash = 0;
    if (pg.weather === 'storm') {
      const cyc = (lt + 1.4) % 4.8;
      if (cyc < 0.14) flash = Math.sin((cyc / 0.14) * Math.PI) * 1.4;
    }

    const L = node.preset;
    const flipWarm = turnState.active ? Math.sin(clamp(turnState.flipP, 0, 1) * Math.PI) : 0;
    const dimMul = lerp(lerp(1.0, 0.34, darkRatio), 1.0, flipWarm * 0.85);
    this.hemiLight.color.setHex(darkRatio > 0.4 && flipWarm < 0.35 ? 0x6c88ab : flipWarm > 0.25 ? 0xfff0d4 : L.hemi[0]);
    this.hemiLight.groundColor.setHex(L.hemi[1]);
    this.hemiLight.intensity = L.hemi[2] * dimMul + flipWarm * 0.48 + flash * 0.5;
    this.keyLight.color.setHex(darkRatio > 0.4 && flipWarm < 0.35 ? 0x8bb0d9 : flipWarm > 0.25 ? 0xffe8bf : L.key[0]);
    this.keyLight.intensity = L.key[1] * dimMul + flipWarm * 0.52 + flash * 0.9;
    this.fillLight.color.setHex(L.fill[0]);
    this.fillLight.intensity = L.fill[1] * lerp(1.0, 0.72, darkRatio);

    // Animasi melipat/berdiri tegak (pop-up hinge) setiap potongan kertas!
    const isFoldingOut = turnState.active && turnState.displayIdx === turnState.fromIdx;
    const foldOutFactor = isFoldingOut ? (1 - easeOutCubic(turnState.foldOutP)) : 1.0;

    // Selama lembar balik halaman masih lewat di awal halaman baru, tahan dulu sebentar sebelum pop-up!
    const flipRevealDelay = (idx > 0) ? 0.32 : 0.0;

    node.cutouts.forEach((c, ci) => {
      const triggerAt = Math.max(c.at, flipRevealDelay);
      const popDt = lt - triggerAt;
      const isFloating = c.baseY > 0.25;
      // Sembunyikan cutout yang belum tiba gilirannya (khusus elemen telat at > 1.8s atau kartu melayang) agar lantai buku selalu rapi!
      const preShowWindow = isFloating ? 0.02 : (c.at > 1.8 ? 0.28 : 2.0);
      const visible = popDt > -preShowWindow;
      c.hinge.visible = visible;
      if (!visible) {
        if (c.pointLight) c.pointLight.intensity = 0;
        if (c.glowSprite) c.glowSprite.visible = false;
        return;
      }

      let stand = cardstockPop(popDt, c.foldDur);
      stand *= foldOutFactor;

      // 0 = rebah rata (-PI/2 * foldDir), 1 = berdiri tegak 3D (0 rad)
      const baseAngle = lerp(c.foldDir * (Math.PI * 0.495), 0, stand);
      const swayAng = stand > 0.85 ? Math.sin(t * 1.8 + ci * 0.9) * c.sway : 0;
      c.hinge.rotation.x = baseAngle + swayAng * 0.35;
      c.hinge.rotation.z = swayAng;

      // Skala halus masuk saat muncul untuk kartu melayang (mis. decreeCard BELASTING)
      const sc = isFloating ? clamp(stand * 1.15, 0.01, 1.0) : 1.0;
      c.hinge.scale.setScalar(sc);
      c.hinge.position.y = c.baseY + (1 - clamp(stand, 0, 1)) * 0.008;

      // Jika lentera: nyala lembut berkedip hangat, lalu PADAM saat `lightsOutAt`!
      if (c.pointLight) {
        const flicker = 0.92 + 0.08 * Math.sin(t * 7.2 + ci * 2.1);
        const litAmt = clamp(stand, 0, 1) * (1 - darkRatio);
        c.pointLight.intensity = c.baseIntensity * flicker * litAmt;
        if (c.glowSprite) {
          c.glowSprite.visible = litAmt > 0.04;
          c.glowSprite.material.opacity = 0.82 * litAmt;
        }
      }
    });

    // Update lembaran balik halaman 3D melengkung!
    this._updateTurningPage(turnState.active ? turnState.flipP : 0);

    // Update cuaca 3D (hujan miring / kunang-kunang)
    this._updateWeather(turnState.active && turnState.flipP > 0.15 && turnState.flipP < 0.85 ? 'none' : pg.weather, t);
  }
}
