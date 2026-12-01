// Nevan Biz 3D — Smooth Clay-Toy Chibi Characters & Procedural 3D Miniature Prop Builders (Three.js ESM)
import * as THREE from 'three';

function makeLabelTexture(text, opts = {}) {
  const w = opts.w || 512;
  const h = opts.h || 160;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const bg = opts.bg || '#1e293b';
  const border = opts.border || '#facc15';
  const fg = opts.fg || '#ffffff';
  const r = opts.radius != null ? opts.radius : 28;

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, r);
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = opts.borderWidth || 10;
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.font = `900 ${opts.fontSize || 64}px "Montserrat", "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(text || ''), w * 0.5, h * 0.52);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeClayFaceTexture(mood = 'happy') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6c8a8';
  ctx.fillRect(0, 0, 512, 512);

  // Soft rosy clay cheeks
  const drawCheek = (cx, cy) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 46);
    g.addColorStop(0, 'rgba(235, 118, 118, 0.52)');
    g.addColorStop(1, 'rgba(235, 118, 118, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
  };
  drawCheek(162, 304);
  drawCheek(350, 304);

  ctx.strokeStyle = '#2d1c16';
  ctx.fillStyle = '#2d1c16';
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;

  if (mood === 'happy' || mood === 'cheer') {
    // Curved smiling anime-clay eyes ^_^
    [194, 318].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, 266, 26, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    });
    // Eyebrows
    ctx.lineWidth = 9;
    [194, 318].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, 224, 24, Math.PI * 1.25, Math.PI * 1.75);
      ctx.stroke();
    });
    // Big cheerful open smile
    ctx.fillStyle = '#7c2020';
    ctx.beginPath();
    ctx.arc(256, 302, 34, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eb7c82';
    ctx.beginPath();
    ctx.arc(256, 330, 18, Math.PI * 1.15, Math.PI * 1.85);
    ctx.fill();
  } else if (mood === 'worried') {
    // Round eyes + concerned angled brows
    [194, 318].forEach((ex) => {
      ctx.beginPath(); ctx.arc(ex, 262, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ex - 5, 256, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2d1c16';
    });
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(166, 224); ctx.lineTo(216, 210); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(346, 224); ctx.lineTo(296, 210); ctx.stroke();
    // Small worried mouth
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 334, 22, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
  } else {
    // Neutral friendly clay smile
    [194, 318].forEach((ex) => {
      ctx.beginPath(); ctx.arc(ex, 260, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ex - 4, 255, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2d1c16';
    });
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(256, 294, 24, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Smooth Matte Clay-Toy Chibi Character (matches Bantukm / Kos-Kosan 3D toy aesthetic!)
export function createClayCharacter(opts = {}) {
  const g = new THREE.Group();
  const shirtCol = opts.shirtColor || 0x2563eb;
  const pantsCol = opts.pantsColor || 0x1e293b;
  const capCol = opts.capColor || 0xef4444;
  const shoeCol = opts.shoeColor || 0x7c2d12;
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf6c8a8, roughness: 0.62, metalness: 0.02 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtCol, roughness: 0.66, metalness: 0.02 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsCol, roughness: 0.72, metalness: 0.02 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeCol, roughness: 0.65 });
  const capMat = new THREE.MeshStandardMaterial({ color: capCol, roughness: 0.55, metalness: 0.05 });

  // Torso (soft rounded capsule/cylinder)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.34, 12, 20), shirtMat);
  torso.position.y = 0.78;
  torso.castShadow = true;
  torso.receiveShadow = true;
  g.add(torso);

  // Legs + rounded shoes
  const legL = new THREE.Group();
  legL.position.set(-0.14, 0.44, 0);
  const legMeshL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 8, 14), pantsMat);
  legMeshL.position.y = -0.15;
  legMeshL.castShadow = true;
  const shoeL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), shoeMat);
  shoeL.scale.set(1.0, 0.62, 1.35);
  shoeL.position.set(0, -0.35, 0.05);
  shoeL.castShadow = true;
  legL.add(legMeshL, shoeL);
  g.add(legL);

  const legR = legL.clone();
  legR.position.x = 0.14;
  g.add(legR);

  // Head with painted expressive clay face texture
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.44, 0);
  const faceTex = makeClayFaceTexture(opts.mood || 'happy');
  const headMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.58, metalness: 0.02 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 24), headMat);
  head.rotation.y = -Math.PI * 0.5; // align canvas center to +Z front
  head.scale.set(1.04, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Cute ears
  [-0.41, 0.41].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 12), skinMat);
    ear.position.set(ex, -0.02, 0.0);
    ear.scale.set(0.65, 1.0, 0.85);
    headGroup.add(ear);
  });

  // Hair tuft / Baseball cap
  if (opts.hasCap !== false) {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.435, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
      capMat
    );
    dome.position.y = 0.06;
    dome.rotation.x = -0.08;
    dome.castShadow = true;
    headGroup.add(dome);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.055, 22, 1, false, -0.95, 1.9), capMat);
    brim.position.set(0, 0.11, opts.capBackwards ? -0.14 : 0.14);
    brim.rotation.y = opts.capBackwards ? Math.PI : 0;
    brim.castShadow = true;
    headGroup.add(brim);

    const button = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), capMat);
    button.position.y = 0.50;
    headGroup.add(button);
  } else {
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x2a1d17, roughness: 0.78 });
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.43, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hair.position.y = 0.05;
    hair.rotation.x = -0.18;
    headGroup.add(hair);
  }
  g.add(headGroup);

  // Articulated Clay Arms + Hands
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.38, 0.96, 0);
    const sleeve = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), shirtMat);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.26, 8, 12), skinMat);
    limb.position.y = -0.20;
    limb.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), skinMat);
    hand.position.y = -0.38;
    arm.add(sleeve, limb, hand);
    return arm;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  g.add(armL, armR);

  // Optional held prop (laundry stack or phone)
  if (opts.holdLaundry) {
    const stack = createLaundryStack(opts.tag || '012');
    stack.position.set(0, 0.78, 0.44);
    stack.scale.setScalar(0.72);
    g.add(stack);
    armL.rotation.x = -0.95; armL.rotation.z = -0.25;
    armR.rotation.x = -0.95; armR.rotation.z = 0.25;
  } else if (opts.holdPhone) {
    const ph = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.30, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.5 })
    );
    ph.position.set(0, 0.90, 0.46);
    g.add(ph);
    armL.rotation.x = -1.05; armL.rotation.z = -0.30;
    armR.rotation.x = -1.05; armR.rotation.z = 0.30;
  }

  g.userData = { headGroup, armL, armR, legL, legR, opts };
  return g;
}

export function animateClayCharacter(char, t, action = 'idle') {
  const { headGroup, armL, armR, legL, legR, opts } = char.userData;
  if (!headGroup) return;
  const ph = opts.phase || 0;
  if (action === 'cheer') {
    const hop = Math.abs(Math.sin(t * 5.2 + ph)) * 0.28;
    char.position.y = (opts.baseY || 0) + hop;
    armL.rotation.z = 2.45 + Math.sin(t * 7 + ph) * 0.25;
    armR.rotation.z = -2.45 - Math.sin(t * 7 + ph) * 0.25;
    armL.rotation.x = 0; armR.rotation.x = 0;
    headGroup.rotation.z = Math.sin(t * 4.5 + ph) * 0.08;
  } else if (action === 'walk') {
    const s = Math.sin(t * 7.5 + ph);
    legL.rotation.x = s * 0.55;
    legR.rotation.x = -s * 0.55;
    if (!opts.holdLaundry && !opts.holdPhone) {
      armL.rotation.x = -s * 0.45;
      armR.rotation.x = s * 0.45;
    }
    char.position.y = (opts.baseY || 0) + Math.abs(s) * 0.06;
  } else if (action === 'talk') {
    headGroup.rotation.y = Math.sin(t * 2.8 + ph) * 0.14;
    headGroup.rotation.x = Math.sin(t * 5.5 + ph) * 0.06;
    if (!opts.holdLaundry && !opts.holdPhone) {
      armR.rotation.x = -0.75 + Math.sin(t * 5.0 + ph) * 0.25;
      armL.rotation.z = 0.22 + Math.sin(t * 3.0 + ph) * 0.10;
    }
  } else {
    headGroup.rotation.y = Math.sin(t * 1.4 + ph) * 0.10;
    char.position.y = (opts.baseY || 0) + Math.sin(t * 2.2 + ph) * 0.025;
  }
}

export function createLaundryStack(tagText = '012') {
  const g = new THREE.Group();
  const colors = [0x93c5fd, 0xfda4af, 0xfde047, 0x86efac];
  colors.forEach((col, i) => {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.14, 0.46),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.82 })
    );
    slab.position.y = 0.07 + i * 0.145;
    slab.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.04;
    slab.castShadow = true;
    slab.receiveShadow = true;
    g.add(slab);
  });
  if (tagText) {
    const tag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.14),
      new THREE.MeshBasicMaterial({ map: makeLabelTexture(tagText, { w: 180, h: 96, bg: '#ffffff', border: '#94a3b8', fg: '#0f172a', fontSize: 52, radius: 10 }) })
    );
    tag.position.set(0, 0.34, 0.24);
    g.add(tag);
  }
  return g;
}

export function createWashingMachine() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.18, 0.88),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.08 })
  );
  body.position.y = 0.59;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Top control panel strip
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.18, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
  );
  panel.position.set(0, 1.06, 0.43);
  g.add(panel);

  // Circular drum door + animated inner spin group
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.31, 0.05, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.4 })
  );
  rim.position.set(0, 0.54, 0.44);
  g.add(rim);

  const drum = new THREE.Group();
  drum.position.set(0, 0.54, 0.43);
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 22),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.25 })
  );
  drum.add(water);
  const clothCols = [0xf43f5e, 0xfacc15, 0x3b82f6];
  clothCols.forEach((c, i) => {
    const a = (i / 3) * Math.PI * 2;
    const blob = new THREE.Mesh(
      new THREE.CircleGeometry(0.10, 12),
      new THREE.MeshBasicMaterial({ color: c })
    );
    blob.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.01);
    drum.add(blob);
  });
  g.add(drum);
  g.userData.drum = drum;
  return g;
}

export function createMiniMotorcycle(color = 0x3b82f6) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.12 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 });

  [-0.38, 0.38].forEach((wx) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.065, 10, 18), tireMat);
    wheel.position.set(wx, 0.20, 0);
    wheel.castShadow = true;
    g.add(wheel);
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.24), bodyMat);
  body.position.set(0, 0.36, 0);
  body.castShadow = true;
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.22), bodyMat);
  front.position.set(0.32, 0.50, 0);
  front.rotation.z = 0.25;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.22), seatMat);
  seat.position.set(-0.12, 0.50, 0);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 8), tireMat);
  handle.rotation.x = Math.PI * 0.5;
  handle.position.set(0.36, 0.70, 0);
  g.add(body, front, seat, handle);
  return g;
}

export function createClayTree(scale = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1.4, 12),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
  );
  trunk.position.y = 0.7;
  trunk.castShadow = true;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.72 });
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 18, 16), leafMat);
  c1.position.set(0, 1.85, 0); c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 14), new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.72 }));
  c2.position.set(0.45, 1.58, 0.25); c2.castShadow = true;
  g.add(trunk, c1, c2);
  g.scale.setScalar(scale);
  return g;
}

export function createSignBoard(text, opts = {}) {
  const w = opts.width || 2.8;
  const h = opts.height || 0.75;
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.12),
    [
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }),
      new THREE.MeshBasicMaterial({ map: makeLabelTexture(text, opts) }),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }),
    ]
  );
  mesh.castShadow = true;
  return mesh;
}

export { makeLabelTexture };
