import * as THREE from 'three';

function createPaperTexture(hex = '#f8f3e9') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3500; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(180,165,142,0.06)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  return new THREE.CanvasTexture(c);
}

function makeMountainLayer(points, depth, material) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], 0);
  points.forEach(([x, y]) => shape.lineTo(x, y));
  shape.lineTo(points[points.length - 1][0], 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeWaveLayer(width, amp, phase, yBase, material) {
  const shape = new THREE.Shape();
  const half = width / 2;
  shape.moveTo(-half, 0);
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = -half + t * width;
    const y = yBase + Math.sin(t * Math.PI * 5 + phase) * amp + Math.cos(t * Math.PI * 2.5 - phase) * (amp * 0.45);
    shape.lineTo(x, y);
  }
  shape.lineTo(half, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false });
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createScene05Papercut({ container, onStateChange }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf6f1e7);

  const camera = new THREE.PerspectiveCamera(34, container.clientWidth / container.clientHeight, 0.1, 60);
  camera.position.set(0, 4.45, 9.15);
  camera.lookAt(0, 1.02, 0);

  // Tactile warm studio lighting
  const hemi = new THREE.HemisphereLight(0xfffbf2, 0xd8cbb6, 1.15);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff3de, 1.75);
  keyLight.position.set(4.5, 8.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  const rimWarm = new THREE.DirectionalLight(0xf6c79c, 0.55);
  rimWarm.position.set(-5, 3, -4);
  scene.add(rimWarm);

  // Shadow-catching table
  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.18;
  table.receiveShadow = true;
  scene.add(table);

  // Shared paper materials
  const creamTex = createPaperTexture('#f7f2e8');
  const matCream = new THREE.MeshStandardMaterial({ map: creamTex, roughness: 0.92 });
  const matCover = new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.88 });
  const matSage = new THREE.MeshStandardMaterial({ color: 0x7b9687, roughness: 0.9 });
  const matForest = new THREE.MeshStandardMaterial({ color: 0x4b6a5d, roughness: 0.9 });
  const matDeepPine = new THREE.MeshStandardMaterial({ color: 0x354f47, roughness: 0.9 });
  const matTerra = new THREE.MeshStandardMaterial({ color: 0xb9593b, roughness: 0.88 });
  const matWarmBrick = new THREE.MeshStandardMaterial({ color: 0xcf7250, roughness: 0.88 });
  const matHinoki = new THREE.MeshStandardMaterial({ color: 0xc29362, roughness: 0.86 });
  const matDarkWood = new THREE.MeshStandardMaterial({ color: 0x6f4f36, roughness: 0.86 });
  const matTeal = new THREE.MeshStandardMaterial({ color: 0x4d8a8e, roughness: 0.84 });
  const matAqua = new THREE.MeshStandardMaterial({ color: 0x79b2b3, roughness: 0.84 });
  const matSand = new THREE.MeshStandardMaterial({ color: 0xe6d4b5, roughness: 0.92 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xd4ad63, roughness: 0.34, metalness: 0.68 });
  const matWindowGlow = new THREE.MeshStandardMaterial({
    color: 0xffe6b3,
    emissive: 0xffc66e,
    emissiveIntensity: 0.45,
    roughness: 0.6,
  });

  // Master Book Group
  const bookGroup = new THREE.Group();
  scene.add(bookGroup);

  // Open Hardcover Book Base
  const coverMesh = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.14, 3.65), matCover);
  coverMesh.position.y = -0.09;
  coverMesh.castShadow = true;
  coverMesh.receiveShadow = true;
  bookGroup.add(coverMesh);

  // Left & Right Thick Paper Page Blocks (angled slightly like an open book)
  const leftPages = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.12, 3.4), matCream);
  leftPages.position.set(-1.38, 0.03, 0);
  leftPages.rotation.z = -0.025;
  leftPages.receiveShadow = true;
  leftPages.castShadow = true;

  const rightPages = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.12, 3.4), matCream);
  rightPages.position.set(1.38, 0.03, 0);
  rightPages.rotation.z = 0.025;
  rightPages.receiveShadow = true;
  rightPages.castShadow = true;

  // Spine crease line
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 3.44), matGold);
  spine.position.set(0, 0.02, 0);
  bookGroup.add(leftPages, rightPages, spine);

  // === BUILD 3 POP-UP CHAPTER DIORAMAS ===
  const chapters = [];

  // CHAPTER 0: 山林溫泉 (Mountain & Hot Spring)
  const ch0 = new THREE.Group();
  ch0.position.set(0, 0.09, 0);

  const mBack0 = makeMountainLayer(
    [[-2.5, 0.55], [-1.7, 1.35], [-0.9, 0.85], [-0.1, 1.72], [0.85, 1.15], [1.65, 1.48], [2.5, 0.6]],
    0.05,
    matSage
  );
  mBack0.position.set(0, 0, -1.25);
  ch0.add(mBack0);

  const mMid0 = makeMountainLayer(
    [[-2.4, 0.38], [-1.3, 1.05], [-0.4, 0.65], [0.55, 1.25], [1.5, 0.72], [2.4, 0.42]],
    0.05,
    matForest
  );
  mMid0.position.set(0, 0, -0.78);
  ch0.add(mMid0);

  // Hinoki hot spring pavilion (left)
  const pavGroup = new THREE.Group();
  pavGroup.position.set(-1.05, 0, 0.05);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 1.15), matSand);
  deck.position.y = 0.06;
  deck.receiveShadow = true;
  pavGroup.add(deck);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.15, 0.75), matAqua);
  pool.position.set(0.05, 0.08, 0.06);
  pavGroup.add(pool);
  [[-0.55, -0.4], [0.55, -0.4], [-0.55, 0.4], [0.55, 0.4]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.82, 0.08), matDarkWood);
    col.position.set(px, 0.45, pz);
    col.castShadow = true;
    pavGroup.add(col);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.45, 4), matHinoki);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.05;
  roof.castShadow = true;
  pavGroup.add(roof);
  ch0.add(pavGroup);

  // Paper bamboo stalks & steam clouds
  for (let i = 0; i < 5; i++) {
    const bam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.0 + i * 0.14, 6), matDeepPine);
    bam.position.set(-2.1 + i * 0.12, 0.55, -0.25 + (i % 2) * 0.25);
    bam.rotation.z = (i - 2) * 0.04;
    bam.castShadow = true;
    ch0.add(bam);
  }
  // Right-side stone lantern & bonsai terrace
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.48, 6), matCover);
  lanternBase.position.set(1.25, 0.24, 0.15);
  const lanternGlow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), matWindowGlow);
  lanternGlow.position.set(1.25, 0.56, 0.15);
  const lanternTop = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 6), matCover);
  lanternTop.position.set(1.25, 0.72, 0.15);
  ch0.add(lanternBase, lanternGlow, lanternTop);

  // Foreground gentle thermal stream paper wave
  const stream0 = makeWaveLayer(5.1, 0.11, 0.6, 0.34, matTeal);
  stream0.position.set(0, 0, 1.05);
  ch0.add(stream0);
  const stream0b = makeWaveLayer(5.1, 0.08, 2.3, 0.22, matAqua);
  stream0b.position.set(0, 0, 1.32);
  ch0.add(stream0b);

  bookGroup.add(ch0);
  chapters.push(ch0);

  // CHAPTER 1: 城市藝廊 (Urban Heritage & Art Gallery — Tainan & Taichung)
  const ch1 = new THREE.Group();
  ch1.position.set(0, 0.09, 0);

  // Tainan red-brick arched courtyard (right)
  const brickWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 0.18), matTerra);
  brickWall.position.set(1.05, 0.58, -0.45);
  brickWall.castShadow = true;
  ch1.add(brickWall);

  const brickRoof = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 0.58), matDarkWood);
  brickRoof.position.set(1.05, 1.18, -0.45);
  brickRoof.castShadow = true;
  ch1.add(brickRoof);

  // Glowing arched windows
  for (let i = 0; i < 3; i++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.22), matWindowGlow);
    win.position.set(0.45 + i * 0.6, 0.48, -0.45);
    ch1.add(win);
  }
  // Courtyard low terracotta wall
  const lowWall = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.36, 0.12), matWarmBrick);
  lowWall.position.set(1.05, 0.18, 0.55);
  lowWall.castShadow = true;
  ch1.add(lowWall);

  // Taichung architectural museum gallery cube (left)
  const galleryCube = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.38, 1.1), matCream);
  galleryCube.position.set(-1.15, 0.69, -0.35);
  galleryCube.castShadow = true;
  ch1.add(galleryCube);
  // Iconic diagonal geometric skylight frame
  const frameGold = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.92, 0.08), matGold);
  frameGold.position.set(-1.15, 0.78, 0.21);
  const frameInner = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.76, 0.1), matWindowGlow);
  frameInner.position.set(-1.15, 0.78, 0.21);
  ch1.add(frameGold, frameInner);

  // Paper autumn terracotta trees
  [[-2.15, 0.35], [2.2, 0.2], [0.02, 0.55]].forEach(([tx, tz], idx) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.55, 6), matDarkWood);
    trunk.position.set(tx, 0.28, tz);
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.28 + (idx % 2) * 0.06, 0),
      idx === 2 ? matGold : matWarmBrick
    );
    crown.position.set(tx, 0.66, tz);
    crown.castShadow = true;
    ch1.add(trunk, crown);
  });

  // Distant city skyline paper cutout
  const skyline = makeMountainLayer(
    [[-2.5, 0.6], [-2.1, 0.6], [-2.1, 1.25], [-1.5, 1.25], [-1.5, 0.85], [-0.7, 0.85], [-0.7, 1.55], [0.1, 1.55], [0.1, 0.95], [1.1, 0.95], [1.1, 1.38], [1.9, 1.38], [1.9, 0.72], [2.5, 0.72]],
    0.04,
    matCover
  );
  skyline.position.set(0, 0, -1.28);
  ch1.add(skyline);

  ch1.scale.y = 0.001;
  ch1.visible = false;
  bookGroup.add(ch1);
  chapters.push(ch1);

  // CHAPTER 2: 海島假期 (Island Vacation — Palau & Mauritius)
  const ch2 = new THREE.Group();
  ch2.position.set(0, 0.09, 0);

  // Tropical Rock Islands silhouette in back
  const islands = makeMountainLayer(
    [[-2.4, 0.25], [-1.8, 0.95], [-1.2, 0.3], [-0.6, 0.18], [0.2, 1.15], [1.0, 0.35], [1.6, 0.85], [2.3, 0.28]],
    0.05,
    matForest
  );
  islands.position.set(0, 0, -1.2);
  ch2.add(islands);

  // Golden sun disc
  const sunDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 32), matGold);
  sunDisc.rotation.x = Math.PI / 2;
  sunDisc.position.set(1.25, 1.28, -1.15);
  ch2.add(sunDisc);

  // Over-water thatched villa pavilion
  const pier = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 1.05), matSand);
  pier.position.set(-0.95, 0.2, -0.15);
  ch2.add(pier);
  const villaBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.75), matWindowGlow);
  villaBody.position.set(-0.95, 0.52, -0.18);
  const villaRoof = new THREE.Mesh(new THREE.ConeGeometry(0.88, 0.45, 4), matHinoki);
  villaRoof.rotation.y = Math.PI / 4;
  villaRoof.position.set(-0.95, 0.98, -0.18);
  villaRoof.castShadow = true;
  ch2.add(villaBody, villaRoof);

  // Paper sailboats
  [[0.85, 0.45], [1.65, -0.15]].forEach(([bx, bz]) => {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.16), matTerra);
    hull.position.set(bx, 0.32, bz);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.52, 3), matCream);
    sail.position.set(bx, 0.62, bz);
    sail.castShadow = true;
    ch2.add(hull, sail);
  });

  // 3 Layered Ocean Wave cutouts with gold foil crest
  const w1 = makeWaveLayer(5.2, 0.16, 0.0, 0.45, matTeal);
  w1.position.set(0, 0, 0.35);
  const w2 = makeWaveLayer(5.2, 0.14, 1.8, 0.34, matAqua);
  w2.position.set(0, 0, 0.85);
  const w3 = makeWaveLayer(5.2, 0.11, 3.5, 0.22, matGold);
  w3.position.set(0, 0, 1.25);
  ch2.add(w1, w2, w3);

  ch2.scale.y = 0.001;
  ch2.visible = false;
  bookGroup.add(ch2);
  chapters.push(ch2);

  // Floating decorative gold paper stars
  const stars = [];
  for (let i = 0; i < 9; i++) {
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), matGold);
    st.position.set(-2.0 + i * 0.5, 1.55 + (i % 3) * 0.25, -0.9 + (i % 2) * 0.5);
    bookGroup.add(st);
    stars.push(st);
  }

  // Chapter folding animation state
  let activeChapter = 0;
  const chapterScale = [1, 0, 0];

  function switchChapter(idx) {
    activeChapter = Math.max(0, Math.min(2, idx));
    onStateChange?.({ type: 'papercutChapter', chapter: activeChapter });
  }

  // Pointer parallax & gentle orbit drag
  let targetRotY = 0;
  let targetRotX = 0.05;
  let isDragging = false;
  let prevX = 0;
  let dragOffsetY = 0;

  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    if (isDragging) {
      dragOffsetY += (e.clientX - prevX) * 0.006;
      dragOffsetY = Math.max(-0.75, Math.min(0.75, dragOffsetY));
      prevX = e.clientX;
    }
    targetRotY = dragOffsetY + nx * 0.38;
    targetRotX = 0.05 + ny * 0.18;
  };
  const onPointerDown = (e) => {
    isDragging = true;
    prevX = e.clientX;
  };
  const onPointerUp = () => { isDragging = false; };

  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    scene,
    camera,
    setLang() {},
    setSubState(action, value) {
      if (action === 'setChapter') switchChapter(value);
    },
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    update(dt, elapsed, motionScale) {
      // Smooth fold/unfold pop-up spring animation
      chapters.forEach((grp, idx) => {
        const goal = idx === activeChapter ? 1 : 0;
        chapterScale[idx] += (goal - chapterScale[idx]) * Math.min(1, dt * 6.5);
        const s = chapterScale[idx];
        grp.visible = s > 0.015;
        grp.scale.y = Math.max(0.001, s);
        grp.rotation.x = (1 - s) * 0.65; // folds neatly like paper pop-up pages!
      });

      const autoSway = Math.sin(elapsed * 0.45) * 0.05 * motionScale;
      bookGroup.rotation.y += (targetRotY + autoSway - bookGroup.rotation.y) * Math.min(1, dt * 4.5);
      bookGroup.rotation.x += (targetRotX - bookGroup.rotation.x) * Math.min(1, dt * 4.5);

      stars.forEach((st, idx) => {
        st.rotation.y = elapsed * 0.8 * motionScale + idx;
        st.position.y = 1.18 + (idx % 3) * 0.14 + Math.sin(elapsed * 1.4 + idx) * 0.05 * motionScale;
      });
    },
    dispose() {
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      creamTex.dispose();
    },
  };
}
