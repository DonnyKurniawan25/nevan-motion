// Nevan Biz 3D — 3D Miniature Diorama Worlds (Town/Kos, Shop Interior, & Business Math Studio)
import * as THREE from 'three';
import {
  createClayCharacter,
  animateClayCharacter,
  createLaundryStack,
  createWashingMachine,
  createMiniMotorcycle,
  createClayTree,
  createSignBoard,
  makeLabelTexture,
} from './nb3d-chars.js';

export function buildBizWorlds(scene, episode) {
  const cfg = episode.worldConfig || {};
  const worlds = {};

  // =========================================================================
  // WORLD 1: 3D MINIATURE TOWN & BUSINESS DIORAMA (Kos-Kosan / Usaha / Toko)
  // =========================================================================
  const town = new THREE.Group();

  // Lush pastel green lawn + asphalt road + dashed stripes + sidewalk
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshStandardMaterial({ color: 0xb7df91, roughness: 0.92 })
  );
  grass.rotation.x = -Math.PI * 0.5;
  grass.receiveShadow = true;
  town.add(grass);

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(42, 0.08, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x8d97a4, roughness: 0.88 })
  );
  road.position.set(0, 0.04, 6.2);
  road.receiveShadow = true;
  town.add(road);

  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(42, 0.14, 1.3),
    new THREE.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.85 })
  );
  sidewalk.position.set(0, 0.07, 3.65);
  sidewalk.receiveShadow = true;
  town.add(sidewalk);

  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let sx = -16; sx <= 16; sx += 3.2) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.02, 0.22), stripeMat);
    st.position.set(sx, 0.09, 6.2);
    town.add(st);
  }

  // Wooden picket fence along front yard
  const fenceGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 });
  for (let fx = -6.5; fx <= 5.5; fx += 0.65) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.72, 0.08), woodMat);
    post.position.set(fx, 0.36, 2.75);
    post.castShadow = true;
    fenceGroup.add(post);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.08, 0.06), woodMat);
  rail.position.set(-0.5, 0.52, 2.75);
  fenceGroup.add(rail);
  town.add(fenceGroup);

  // Soft stylized background Campus building + trees + bushes
  const campus = new THREE.Group();
  const campBody = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 6.2, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xe7e5e0, roughness: 0.85 })
  );
  campBody.position.set(-2.0, 3.1, -9.2);
  campBody.castShadow = true;
  campus.add(campBody);
  const winMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.35 });
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.1), winMat);
      w.position.set(-6.2 + c * 1.68, 1.4 + r * 1.75, -7.08);
      campus.add(w);
    }
  }
  const campSign = createSignBoard(cfg.landmarkLabel || 'KAMPUS', { bg: '#0f172a', border: '#38bdf8', fontSize: 64, width: 3.1, height: 0.78 });
  campSign.position.set(-2.0, 6.6, -7.1);
  campus.add(campSign);
  town.add(campus);

  // Lush clay trees & rounded bushes
  [[-7.8, -2.5, 1.15], [7.6, -3.5, 1.25], [8.5, 1.2, 0.95], [-8.4, 2.2, 0.9], [4.2, -7.5, 1.3]].forEach(([tx, tz, sc]) => {
    const tr = createClayTree(sc);
    tr.position.set(tx, 0, tz);
    town.add(tr);
  });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.78 });
  for (let bx = -4.8; bx <= 3.6; bx += 1.4) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), bushMat);
    b.position.set(bx, 0.28, 1.95);
    b.castShadow = true;
    town.add(b);
  }

  // --- MAIN DYNAMIC BUILDING (Morphs 1-Story -> 2-Story + Cutaway Floorplan!) ---
  const isCafe = cfg.shopTheme === 'cafe';
  const bldg = new THREE.Group();
  bldg.position.set(-1.2, 0, -1.8);
  const wallMat = new THREE.MeshStandardMaterial({ color: cfg.wallColor || (isCafe ? 0xfef7ea : 0xf5f2eb), roughness: 0.80 });
  const roofMat = new THREE.MeshStandardMaterial({ color: cfg.roofColor || (isCafe ? 0x7c2d12 : 0xd95f43), roughness: 0.76 });
  const creamWinMat = new THREE.MeshStandardMaterial({ color: isCafe ? 0xfde68a : 0xfef3c7, roughness: 0.45 });

  // Ground Floor
  const floor1 = new THREE.Group();
  const f1Box = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.4, 5.2), wallMat);
  f1Box.position.y = 1.2;
  f1Box.castShadow = true; f1Box.receiveShadow = true;
  floor1.add(f1Box);
  for (let i = 0; i < 4; i++) {
    const wx = -2.7 + i * 1.8;
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.12), creamWinMat);
    win.position.set(wx, 1.35, 2.61);
    floor1.add(win);
  }
  bldg.add(floor1);

  // Cutaway Interior Rooms (8 mini bedrooms visible when roof hides!)
  const cutaway = new THREE.Group();
  const floorBase = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.12, 5.0), new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.85 }));
  floorBase.position.y = 0.08;
  cutaway.add(floorBase);
  const partMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.8 });
  const bedColors = [0x38bdf8, 0xfb7185, 0xfacc15, 0x4ade80, 0xa78bfa, 0xfb923c, 0x2dd4bf, 0xf472b6];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const rx = -2.75 + c * 1.82;
      const rz = r === 0 ? -1.2 : 1.2;
      // Room divider wall
      if (c < 3) {
        const div = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.8, 2.2), partMat);
        div.position.set(rx + 0.91, 0.9, rz);
        cutaway.add(div);
      }
      // Colorful mini bed + pillow + white AC unit
      const bed = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.32, 1.35), new THREE.MeshStandardMaterial({ color: bedColors[r * 4 + c], roughness: 0.72 }));
      bed.position.set(rx - 0.18, 0.24, rz);
      bed.castShadow = true;
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.28), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      pillow.position.set(rx - 0.18, 0.44, rz - 0.46);
      const ac = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.22), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
      ac.position.set(rx + 0.15, 1.55, rz - 0.95);
      cutaway.add(bed, pillow, ac);
    }
  }
  const midWall = new THREE.Mesh(new THREE.BoxGeometry(7.3, 1.8, 0.14), partMat);
  midWall.position.set(0, 0.9, 0);
  cutaway.add(midWall);
  // Cute mini resident inside cutaway room
  const miniRes = createClayCharacter({ shirtColor: 0xec4899, hasCap: false, mood: 'happy' });
  miniRes.scale.setScalar(0.56);
  miniRes.position.set(0.95, 0.14, 1.3);
  cutaway.add(miniRes);
  cutaway.visible = false;
  bldg.add(cutaway);

  // Second Floor (pops smoothly upward when upgraded!)
  const floor2 = new THREE.Group();
  const f2Box = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.35, 5.2), wallMat);
  f2Box.position.y = 3.55;
  f2Box.castShadow = true; f2Box.receiveShadow = true;
  floor2.add(f2Box);
  for (let i = 0; i < 4; i++) {
    const wx = -2.7 + i * 1.8;
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.12), creamWinMat);
    win.position.set(wx, 3.65, 2.61);
    floor2.add(win);
  }
  // Balcony slab + navy railings
  const balc = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.16, 1.0), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
  balc.position.set(0, 2.42, 3.0);
  floor2.add(balc);
  const railMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45 });
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.09, 0.09), railMat);
  topBar.position.set(0, 3.15, 3.45);
  floor2.add(topBar);
  for (let rx = -3.8; rx <= 3.85; rx += 0.64) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), railMat);
    bar.position.set(rx, 2.78, 3.45);
    floor2.add(bar);
  }
  bldg.add(floor2);

  // Pitched Terracotta Roof + Building Signboard
  const roofGroup = new THREE.Group();
  const roofGeo = new THREE.ConeGeometry(5.85, 2.15, 4);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  roofMesh.rotation.y = Math.PI * 0.25;
  roofMesh.scale.set(1.06, 1.0, 0.74);
  roofMesh.position.y = 1.08;
  roofMesh.castShadow = true;
  roofGroup.add(roofMesh);

  const bldgSign = createSignBoard(cfg.buildingLabel || 'KOPI SUDUT', { bg: '#0f172a', border: '#facc15', fontSize: 66, width: 3.3, height: 0.84 });
  bldgSign.position.set(0, 0.48, 3.28);
  roofGroup.add(bldgSign);
  bldg.add(roofGroup);
  town.add(bldg);

  // --- ADJACENT KIOSK (LAUNDRY KOIN or DRIVE THRU Cafe Booth!) ---
  const kiosk = new THREE.Group();
  kiosk.position.set(5.3, 0, -1.2);
  const kBody = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 2.5, 3.8),
    new THREE.MeshStandardMaterial({ color: isCafe ? 0xfdf3e7 : 0xf1f5f9, roughness: 0.8 })
  );
  kBody.position.y = 1.25; kBody.castShadow = true; kBody.receiveShadow = true;
  const kRoof = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.34, 4.4),
    new THREE.MeshStandardMaterial({ color: cfg.kioskColor || (isCafe ? 0xd97706 : 0x10b981), roughness: 0.6 })
  );
  kRoof.position.set(0, 2.65, 0.25); kRoof.castShadow = true;
  const kSign = createSignBoard(
    cfg.kioskLabel || 'LAUNDRY KOIN',
    isCafe
      ? { bg: '#78350f', border: '#fde68a', fg: '#fef3c7', fontSize: 54, width: 3.5, height: 0.74 }
      : { bg: '#059669', border: '#a7f3d0', fontSize: 54, width: 3.5, height: 0.74 }
  );
  kSign.position.set(0, 2.68, 2.48);
  kiosk.add(kBody, kRoof, kSign);
  const kioskWashers = [];
  if (isCafe) {
    // Sleek Drive-Thru order window + glowing espresso ledge + giant takeaway coffee cup sculpture!
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.15, 0.16), new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.5 }));
    winFrame.position.set(0, 1.52, 1.92);
    const winGlass = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.92, 0.18), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xca8a04, emissiveIntensity: 0.28, roughness: 0.2 }));
    winGlass.position.set(0, 1.52, 1.93);
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 0.52), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 }));
    ledge.position.set(0, 0.92, 2.08);
    // Cute takeaway cups on ledge
    [-0.75, 0.0, 0.75].forEach((cx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.36, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
      cup.position.set(cx, 1.18, 2.12);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.135, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 }));
      sleeve.position.set(cx, 1.16, 2.12);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.4 }));
      lid.position.set(cx, 1.38, 2.12);
      kiosk.add(cup, sleeve, lid);
    });
    kiosk.add(winFrame, winGlass, ledge);
  } else {
    for (let i = 0; i < 3; i++) {
      const wm = createWashingMachine();
      wm.position.set(-1.15 + i * 1.15, 0.05, 1.52);
      wm.scale.setScalar(0.95);
      kiosk.add(wm);
      kioskWashers.push(wm);
    }
  }
  town.add(kiosk);

  // --- PARKING CANOPY + ROW OF MINI MOTORCYCLES ---
  const canopyGroup = new THREE.Group();
  const cTop = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 2.2), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.58, roughness: 0.2 }));
  cTop.position.set(-1.2, 2.1, 2.1);
  canopyGroup.add(cTop);
  [-4.6, -1.2, 2.2].forEach((px) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.1, 10), railMat);
    p.position.set(px, 1.05, 3.05);
    canopyGroup.add(p);
  });
  town.add(canopyGroup);

  const motoGroup = new THREE.Group();
  const motoCols = [0x3b82f6, 0x1e293b, 0xf8fafc, 0x22c55e, 0xfacc15, 0xef4444, 0x06b6d4, 0xa855f7];
  for (let i = 0; i < 8; i++) {
    const m = createMiniMotorcycle(motoCols[i % motoCols.length]);
    m.position.set(-4.8 + i * 1.15, 0.02, 3.45);
    m.rotation.y = 0.22;
    motoGroup.add(m);
  }
  town.add(motoGroup);

  // --- QUEUING CROWD & CELEBRATING TEAM ---
  const crowdGroup = new THREE.Group();
  const crowdChars = [];
  const shirtPal = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xec4899, 0x06b6d4];
  for (let i = 0; i < 10; i++) {
    const ch = createClayCharacter({
      shirtColor: shirtPal[i % shirtPal.length],
      capColor: shirtPal[(i + 3) % shirtPal.length],
      hasCap: i % 2 === 0,
      mood: 'happy',
      phase: i * 0.7,
      baseY: 0,
    });
    ch.scale.setScalar(0.68);
    ch.position.set(-5.0 + i * 0.96, 0, 2.35 + (i % 2) * 0.65);
    crowdGroup.add(ch);
    crowdChars.push(ch);
  }
  town.add(crowdGroup);

  const cheerGroup = new THREE.Group();
  const cheerChars = [
    createClayCharacter({ shirtColor: isCafe ? 0x059669 : 0xf472b6, capColor: isCafe ? 0x78350f : 0xf8fafc, mood: 'cheer', holdLaundry: !isCafe, tag: '011', phase: 0.0 }),
    createClayCharacter({ shirtColor: 0x1e293b, capColor: isCafe ? 0xd97706 : 0xef4444, mood: 'cheer', capBackwards: true, phase: 1.2 }),
    createClayCharacter({ shirtColor: isCafe ? 0x92400e : 0x8b5cf6, capColor: 0xfef3c7, mood: 'cheer', phase: 2.4 }),
  ];
  cheerChars[0].position.set(-2.0, 0.05, 4.4);
  cheerChars[1].position.set(0.0, 0.05, 4.5);
  cheerChars[2].position.set(2.0, 0.05, 4.4);
  cheerChars.forEach((c) => { c.scale.setScalar(0.95); c.userData.opts.baseY = 0.05; cheerGroup.add(c); });
  town.add(cheerGroup);

  scene.add(town);
  worlds.town = { group: town, floor1, floor2, roofGroup, cutaway, miniRes, kiosk, kioskWashers, canopyGroup, motoGroup, crowdGroup, crowdChars, cheerGroup, cheerChars };

  // =========================================================================
  // WORLD 2: 3D COZY SHOP INTERIOR (Counter, Clay Staff & Customer, Washers)
  // =========================================================================
  const shop = new THREE.Group();
  const shopFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshStandardMaterial({ color: 0xe5e0d8, roughness: 0.82 })
  );
  shopFloor.rotation.x = -Math.PI * 0.5;
  shopFloor.receiveShadow = true;
  shop.add(shopFloor);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(16, 7.5, 0.3),
    new THREE.MeshStandardMaterial({ color: isCafe ? 0x43302b : 0x475569, roughness: 0.88 })
  );
  backWall.position.set(0, 3.75, -3.5);
  backWall.receiveShadow = true;
  shop.add(backWall);

  // Wooden reception counter
  const counter = new THREE.Group();
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.35, 1.15), new THREE.MeshStandardMaterial({ color: isCafe ? 0x6b4226 : 0x78553a, roughness: 0.86 }));
  cBase.position.set(0, 0.68, 0);
  cBase.castShadow = true; cBase.receiveShadow = true;
  const cTop2 = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.14, 1.35), new THREE.MeshStandardMaterial({ color: isCafe ? 0xfef3c7 : 0xf8fafc, roughness: 0.35 }));
  cTop2.position.set(0, 1.42, 0);
  cTop2.castShadow = true; cTop2.receiveShadow = true;
  const cSign = createSignBoard(
    cfg.shopCounterLabel || 'LAUNDRY',
    isCafe
      ? { bg: '#292524', border: '#fbbf24', fg: '#fef3c7', fontSize: 60, width: 2.6, height: 0.72 }
      : { bg: '#ffffff', border: '#38bdf8', fg: '#1d4ed8', fontSize: 64, width: 2.3, height: 0.72 }
  );
  cSign.position.set(0, 0.72, 0.56);
  counter.add(cBase, cTop2, cSign);

  const shopWashers = [];
  if (isCafe) {
    // 3D Espresso Machine + Golden Croissant Display + Iced Coffee Cups on Barista Counter!
    const espBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.92, 0.78), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.45 }));
    espBody.position.set(-1.35, 1.95, -0.05); espBody.castShadow = true;
    const espChrome = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.24, 0.82), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.75 }));
    espChrome.position.set(-1.35, 2.28, 0.0);
    // Warm pastry glass display case right side
    const pastryGlass = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.65, 0.72), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.48, roughness: 0.1 }));
    pastryGlass.position.set(1.65, 1.82, 0.05);
    [-0.3, 0.25].forEach((px) => {
      const crois = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 }));
      crois.scale.set(1.35, 0.7, 0.9);
      crois.position.set(1.65 + px, 1.62, 0.08);
      counter.add(crois);
    });
    // Ready takeaway iced coffee cups in center
    [-0.18, 0.34].forEach((cx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.42, 12), new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.35 }));
      cup.position.set(cx, 1.70, 0.24);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.135, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 }));
      sleeve.position.set(cx, 1.68, 0.24);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65 }));
      dome.position.set(cx, 1.91, 0.24);
      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8), new THREE.MeshStandardMaterial({ color: 0x059669 }));
      straw.position.set(cx + 0.04, 2.02, 0.24); straw.rotation.z = -0.18;
      counter.add(cup, sleeve, dome, straw);
    });
    counter.add(espBody, espChrome, pastryGlass);

    // Warm roastery back wall shelves with glowing menu board & coffee bean jars!
    const menuBoard = createSignBoard('MENU KOPI · ESPRESSO · AREN · CROISSANT', { bg: '#1c1917', border: '#d97706', fg: '#fde68a', fontSize: 38, width: 6.2, height: 1.05 });
    menuBoard.position.set(0, 4.05, -3.28);
    shop.add(menuBoard);
    for (let s = 0; s < 2; s++) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.65), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }));
      sh.position.set(0, 1.85 + s * 1.05, -3.05);
      shop.add(sh);
      for (let j = -2.4; j <= 2.4; j += 0.96) {
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.52, 12), new THREE.MeshStandardMaterial({ color: (Math.round(j * 10) % 2 === 0) ? 0x92400e : 0x059669, roughness: 0.5 }));
        jar.position.set(j, 2.18 + s * 1.05, -3.02);
        shop.add(jar);
      }
    }
  } else {
    // Laundry stacks on counter + back row spinning washers
    const st1 = createLaundryStack('012'); st1.position.set(-0.45, 1.50, 0.05);
    const st2 = createLaundryStack(''); st2.position.set(1.25, 1.50, 0.08);
    counter.add(st1, st2);
    for (let i = 0; i < 3; i++) {
      const wm = createWashingMachine();
      wm.position.set(-2.2 + i * 1.4, 0, -2.5);
      shop.add(wm);
      shopWashers.push(wm);
    }
  }
  shop.add(counter);

  // Staff behind counter (emerald barista apron in cafe mode!) + Customer in front
  const staff = createClayCharacter({ shirtColor: isCafe ? 0x065f46 : 0x1e293b, capColor: isCafe ? 0x92400e : 0xef4444, capBackwards: !isCafe, mood: 'happy', phase: 0.3 });
  staff.position.set(0.95, 0.38, -1.05);
  staff.scale.setScalar(1.15);
  staff.userData.opts.baseY = 0.38;
  const customer = createClayCharacter({ shirtColor: 0xfacc15, pantsColor: 0x2563eb, capColor: 0x2563eb, mood: 'worried', phase: 1.5 });
  customer.position.set(-1.35, 0, 1.85);
  customer.rotation.y = Math.PI - 0.55;
  customer.scale.setScalar(1.18);
  customer.userData.opts.baseY = 0;
  shop.add(staff, customer);

  shop.visible = false;
  scene.add(shop);
  worlds.shop = { group: shop, staff, customer, shopWashers };

  // =========================================================================
  // WORLD 3: 3D BUSINESS MATH STUDIO (Slicing Revenue Bar, Balance Scale, ROI, Cubes)
  // =========================================================================
  const mathStudio = new THREE.Group();
  const studioFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 34),
    new THREE.MeshStandardMaterial({ color: 0xf2f0e8, roughness: 0.95 })
  );
  studioFloor.rotation.x = -Math.PI * 0.5;
  studioFloor.receiveShadow = true;
  mathStudio.add(studioFloor);

  // --- Prop A: 3D Golden Revenue Bar + Animated Red-Handle Slicing Knife ---
  const sliceGroup = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.20, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.78 })
  );
  board.position.y = 0.10; board.receiveShadow = true;
  sliceGroup.add(board);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf6d54a, roughness: 0.42, metalness: 0.08 });
  const mainBar = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.25, 1.45), goldMat);
  mainBar.position.set(0, 0.82, 0);
  mainBar.castShadow = true; mainBar.receiveShadow = true;
  sliceGroup.add(mainBar);

  const cutSlices = [];
  for (let i = 0; i < 4; i++) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.25, 1.45), goldMat);
    sl.position.set(2.4, 0.82, 0);
    sl.castShadow = true;
    sl.visible = false;
    sliceGroup.add(sl);
    cutSlices.push(sl);
  }

  // 3D Knife (metallic blade + coral red handle)
  const knife = new THREE.Group();
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.65, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.65 })
  );
  blade.position.y = 0.82;
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.58, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 })
  );
  handle.position.y = 1.92;
  knife.add(blade, handle);
  knife.position.set(1.8, 3.2, 0);
  knife.visible = false;
  sliceGroup.add(knife);
  mathStudio.add(sliceGroup);

  // --- Prop B: 3D Physical Balance Scale (BIAYA vs OMZET -> PAS!) ---
  const scaleGroup = new THREE.Group();
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45, metalness: 0.15 });
  const beamMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.42 });
  const sBase = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.20, 0.24, 28), navyMat);
  sBase.position.y = 0.12; sBase.castShadow = true;
  const sPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.35, 16), navyMat);
  sPillar.position.y = 1.28; sPillar.castShadow = true;
  const sKnob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), navyMat);
  sKnob.position.y = 2.48;
  scaleGroup.add(sBase, sPillar, sKnob);

  const scaleBeam = new THREE.Group();
  scaleBeam.position.y = 2.48;
  const barMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 4.6, 10, 16), beamMat);
  barMesh.rotation.z = Math.PI * 0.5;
  barMesh.castShadow = true;
  scaleBeam.add(barMesh);

  const makePan = (side) => {
    const p = new THREE.Group();
    p.position.set(side * 2.25, 0, 0);
    const strL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 8), navyMat);
    strL.position.set(-0.36, -0.72, 0); strL.rotation.z = -0.25;
    const strR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 8), navyMat);
    strR.position.set(0.36, -0.72, 0); strR.rotation.z = 0.25;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.82, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    plate.position.y = -1.42; plate.receiveShadow = true;
    p.add(strL, strR, plate);
    return p;
  };
  const panL = makePan(-1);
  const panR = makePan(1);
  const weightL = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.85, 1.05),
    [
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0xf87171, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 }),
      new THREE.MeshBasicMaterial({ map: makeLabelTexture(cfg.scaleLeftLabel || 'BIAYA 24', { w: 380, h: 180, bg: '#ef4444', border: '', fg: '#0f172a', fontSize: 66, radius: 6 }) }),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 }),
    ]
  );
  weightL.position.y = -0.94; weightL.castShadow = true;
  panL.add(weightL);

  const weightR = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.85, 1.05),
    [
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55 }),
      new THREE.MeshBasicMaterial({ map: makeLabelTexture(cfg.scaleRightLabel || 'OMZET 24', { w: 380, h: 180, bg: '#22c55e', border: '', fg: '#ffffff', fontSize: 64, radius: 6 }) }),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 }),
    ]
  );
  weightR.position.y = -0.94; weightR.castShadow = true;
  panR.add(weightR);

  scaleBeam.add(panL, panR);
  scaleGroup.add(scaleBeam);
  scaleGroup.visible = false;
  mathStudio.add(scaleGroup);

  // --- Prop C: 3D Payback / ROI Segmented Years Bar (TAHUN 1 .. TAHUN 5) ---
  const roiGroup = new THREE.Group();
  const roiSegs = [];
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.72, 1.15),
      [
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45 }),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 }),
        new THREE.MeshBasicMaterial({ map: makeLabelTexture(`TAHUN ${i + 1}`, { w: 260, h: 150, bg: '#64748b', border: '#cbd5e1', fg: '#ffffff', fontSize: 48, radius: 8 }) }),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5 }),
      ]
    );
    seg.position.set(-2.56 + i * 1.28, 0.36, 0);
    seg.castShadow = true; seg.receiveShadow = true;
    roiGroup.add(seg);
    roiSegs.push(seg);
  }
  const roiCursor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 1.32), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 }));
  roiCursor.position.set(-3.1, 0.85, 0);
  roiCursor.castShadow = true;
  roiGroup.add(roiCursor);
  roiGroup.visible = false;
  mathStudio.add(roiGroup);

  // --- Prop D: 3 Glossy Bouncing Mystery Question Cubes ([?] [?] [?]) ---
  const cubesGroup = new THREE.Group();
  const cubes = [];
  const cubeCols = [
    { top: '#ef4444', pad: 0xfecaca },
    { top: '#14b8a6', pad: 0x99f6e4 },
    { top: '#facc15', pad: 0xfef08a },
  ];
  cubeCols.forEach((cc, i) => {
    const cx = -2.1 + i * 2.1;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 1.5), new THREE.MeshStandardMaterial({ color: cc.pad, roughness: 0.6 }));
    pad.position.set(cx, 0.08, 0); pad.receiveShadow = true;
    const qTex = makeLabelTexture('?', { w: 256, h: 256, bg: cc.top, border: '', fg: '#ffffff', fontSize: 156, radius: 22 });
    const qMat = new THREE.MeshStandardMaterial({ map: qTex, roughness: 0.32, metalness: 0.05 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.02, 1.02), qMat);
    box.position.set(cx, 0.82, 0); box.castShadow = true;
    cubesGroup.add(pad, box);
    cubes.push(box);
  });
  cubesGroup.visible = false;
  mathStudio.add(cubesGroup);

  mathStudio.visible = false;
  scene.add(mathStudio);
  worlds.mathStudio = {
    group: mathStudio,
    sliceGroup, mainBar, cutSlices, knife,
    scaleGroup, scaleBeam, panL, panR, weightR,
    roiGroup, roiSegs, roiCursor,
    cubesGroup, cubes,
  };

  return worlds;
}

export function updateBizWorlds(worlds, sceneDef, t, camera, renderer) {
  const C = window.BizCore;
  const dur = Math.max(0.01, (sceneDef.end || 1) - (sceneDef.start || 0));
  const localT = Math.max(0, t - (sceneDef.start || 0));
  const p = C.clamp(localT / dur, 0, 1);
  const pe = C.easeInOutCubic(p);

  const worldName = sceneDef.world || 'town';
  worlds.town.group.visible = worldName === 'town';
  worlds.shop.group.visible = worldName === 'shop';
  worlds.mathStudio.group.visible = worldName === 'mathStudio';

  // Background sky/studio color matching world
  if (worldName === 'mathStudio') {
    renderer.setClearColor(0xf2f0e8, 1);
  } else if (worldName === 'shop') {
    renderer.setClearColor(0x334155, 1);
  } else {
    renderer.setClearColor(0xc7e6f5, 1);
  }

  // Smooth Camera Interpolation
  const camFrom = sceneDef.camFrom || [8.5, 8.8, 12.2];
  const camTo = sceneDef.camTo || [7.2, 8.2, 11.2];
  const lookFrom = sceneDef.lookFrom || [0, 1.5, 0];
  const lookTo = sceneDef.lookTo || [0, 1.5, 0];
  camera.position.set(
    C.lerp(camFrom[0], camTo[0], pe),
    C.lerp(camFrom[1], camTo[1], pe),
    C.lerp(camFrom[2], camTo[2], pe)
  );
  camera.lookAt(
    C.lerp(lookFrom[0], lookTo[0], pe),
    C.lerp(lookFrom[1], lookTo[1], pe),
    C.lerp(lookFrom[2], lookTo[2], pe)
  );

  // --- Animate TOWN DIORAMA ---
  if (worldName === 'town') {
    const tw = worlds.town;
    const isCutaway = !!sceneDef.cutaway;
    tw.cutaway.visible = isCutaway;
    tw.floor1.visible = !isCutaway;

    // Smooth 1 -> 2 floor upgrade morph!
    const floors = sceneDef.floors != null ? sceneDef.floors : 1;
    let f2Scale = floors >= 2 ? 1 : 0;
    if (sceneDef.upgradeFloor2At != null) {
      const up = C.easeOutBack(C.clamp((localT - sceneDef.upgradeFloor2At) / 0.65, 0, 1));
      f2Scale = up;
    }
    tw.floor2.visible = !isCutaway && f2Scale > 0.01;
    tw.floor2.scale.y = Math.max(0.01, f2Scale);
    tw.roofGroup.visible = !isCutaway;
    tw.roofGroup.position.y = C.lerp(2.40, 4.72, C.clamp(f2Scale, 0, 1));

    // Toggle kiosk, parking canopy, motorcycles, queuing crowd, cheering team
    tw.kiosk.visible = !!sceneDef.showKiosk;
    if (sceneDef.kioskPopAt != null) {
      const kp = C.easeOutBack(C.clamp((localT - sceneDef.kioskPopAt) / 0.55, 0, 1));
      tw.kiosk.scale.setScalar(Math.max(0.001, kp));
    } else {
      tw.kiosk.scale.setScalar(1);
    }
    tw.kioskWashers.forEach((wm, i) => {
      if (wm.userData.drum) wm.userData.drum.rotation.z = -t * (6.0 + i * 0.7);
    });

    tw.canopyGroup.visible = !!sceneDef.showCanopy;
    tw.motoGroup.visible = !!sceneDef.showMotorcycles;
    tw.crowdGroup.visible = !!sceneDef.showCrowd;
    tw.cheerGroup.visible = !!sceneDef.celebrate;

    if (tw.cutaway.visible) animateClayCharacter(tw.miniRes, t, 'walk');
    if (tw.crowdGroup.visible) tw.crowdChars.forEach((c) => animateClayCharacter(c, t, 'idle'));
    if (tw.cheerGroup.visible) tw.cheerChars.forEach((c) => animateClayCharacter(c, t, 'cheer'));
  }

  // --- Animate SHOP INTERIOR ---
  if (worldName === 'shop') {
    const sh = worlds.shop;
    animateClayCharacter(sh.staff, t, sceneDef.staffAction || 'talk');
    animateClayCharacter(sh.customer, t, sceneDef.customerAction || 'idle');
    sh.shopWashers.forEach((wm, i) => {
      if (wm.userData.drum) wm.userData.drum.rotation.z = -t * (5.8 + i * 0.6);
    });
  }

  // --- Animate 3D BUSINESS MATH STUDIO ---
  if (worldName === 'mathStudio') {
    const ms = worlds.mathStudio;
    const mode = sceneDef.mathMode || 'revenueSlice';
    ms.sliceGroup.visible = mode === 'revenueSlice';
    ms.scaleGroup.visible = mode === 'balanceScale';
    ms.roiGroup.visible = mode === 'roiTimeline';
    ms.cubesGroup.visible = mode === 'mysteryCubes';

    if (mode === 'revenueSlice') {
      const slices = sceneDef.slices || [];
      let cutCount = 0;
      let knifeVisible = false;
      let knifeX = 2.2, knifeY = 2.55;

      if (slices.length) {
        const firstAt = slices[0].at != null ? slices[0].at : 0.7;
        if (localT >= firstAt - 0.35) {
          knifeVisible = true;
          knifeX = 2.2;
          knifeY = 2.55;
        }
      }

      slices.forEach((sl, idx) => {
        const st = sl.at != null ? sl.at : 0.7 + idx * 1.1;
        const kAge = localT - st;
        if (kAge >= 0) {
          const cutP = C.clamp(kAge / 0.50, 0, 1);
          knifeX = 2.2 - idx * 0.72;
          if (cutP < 1) {
            knifeY = cutP < 0.52 ? C.lerp(2.55, 0.28, C.easeOutCubic(cutP / 0.52)) : C.lerp(0.28, 2.55, (cutP - 0.52) / 0.48);
          } else {
            knifeY = 2.55;
          }
          if (kAge >= 0.16) cutCount = idx + 1;
        }
        const chunk = ms.cutSlices[idx];
        if (chunk) {
          const driftP = C.easeOutCubic(C.clamp((kAge - 0.16) / 0.55, 0, 1));
          chunk.visible = kAge >= 0.16;
          chunk.position.x = (2.2 - idx * 0.72) + 0.48 + driftP * 1.15;
        }
      });

      const remainFrac = C.clamp(1 - cutCount * 0.13, 0.44, 1.0);
      ms.mainBar.scale.x = remainFrac;
      ms.mainBar.position.x = -3.0 * (1 - remainFrac);
      ms.knife.visible = knifeVisible;
      ms.knife.position.set(knifeX, knifeY, 0);
    }

    if (mode === 'balanceScale') {
      const balAt = sceneDef.balanceAt != null ? sceneDef.balanceAt : 1.2;
      const dropP = C.clamp((localT - balAt) / 0.65, 0, 1);
      const settled = C.springPop(dropP);
      // Starts tilted down to left (heavy expenses), balances level when right weight lands!
      const tilt = C.lerp(0.24, 0.0, settled);
      ms.scaleBeam.rotation.z = tilt;
      ms.panL.rotation.z = -tilt;
      ms.panR.rotation.z = -tilt;
      ms.weightR.visible = localT >= balAt - 0.15;
      ms.weightR.position.y = C.lerp(2.5, -0.94, C.easeOutCubic(dropP));
    }

    if (mode === 'roiTimeline') {
      const scanP = C.easeInOutCubic(C.clamp(localT / Math.max(1.2, dur * 0.72), 0, 1));
      ms.roiCursor.position.x = C.lerp(-3.1, 3.1, scanP);
      ms.roiSegs.forEach((seg, i) => {
        const hit = scanP >= (i + 0.35) / 5;
        seg.position.y = hit ? 0.48 : 0.36;
      });
    }

    if (mode === 'mysteryCubes') {
      ms.cubes.forEach((box, i) => {
        const bob = Math.abs(Math.sin(t * 3.8 + i * 1.1)) * 0.42;
        box.position.y = 0.80 + bob;
        box.rotation.y = Math.sin(t * 1.6 + i) * 0.32;
      });
    }
  }
}
