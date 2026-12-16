import * as THREE from 'three';

function createBokehTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 232, 185, 0.95)');
  g.addColorStop(0.4, 'rgba(218, 176, 108, 0.45)');
  g.addColorStop(1, 'rgba(218, 176, 108, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createScene04Corridor({ container, hotels, onSelectHotel, onOpenHotel, onStateChange }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070c17);
  scene.fog = new THREE.FogExp2(0x070c17, 0.048);

  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 80);

  // Sort 8 featured hotels chronologically for the 1977–2026 corridor story
  const galleryHotels = [...hotels].sort((a, b) => a.year - b.year);
  const count = galleryHotels.length;

  // Lighting
  const ambient = new THREE.AmbientLight(0x3a4a6e, 1.3);
  scene.add(ambient);

  const spotLight = new THREE.SpotLight(0xffe0ad, 8.5, 26, Math.PI * 0.34, 0.65, 1.1);
  spotLight.position.set(0, 5.5, 4);
  scene.add(spotLight);
  scene.add(spotLight.target);

  const rimLight = new THREE.DirectionalLight(0x6c88bd, 0.9);
  rimLight.position.set(-4, 4, -6);
  scene.add(rimLight);

  // Curved Architectural Gallery Hall (sweeping circular arc)
  const arcRadius = 11.5;
  const angleStep = 0.32;

  // Reflective dark marble floor
  const floorGeo = new THREE.PlaneGeometry(46, 46);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0b1120,
    roughness: 0.24,
    metalness: 0.65,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -2.05;
  scene.add(floor);

  // Architectural bronze floor & ceiling guide rails along the curve
  const railMat = new THREE.LineBasicMaterial({ color: 0xc9a365, transparent: true, opacity: 0.32 });
  [-1.98, 2.35].forEach((ry) => {
    [arcRadius - 2.6, arcRadius + 0.55].forEach((rr) => {
      const pts = [];
      for (let i = -8; i <= count * 4 + 8; i++) {
        const a = (i / 4) * angleStep - 0.5;
        pts.push(new THREE.Vector3(Math.sin(a) * rr, ry, -Math.cos(a) * rr + arcRadius));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      scene.add(new THREE.Line(lineGeo, railMat));
    });
  });

  // Curved outer dark gallery wall behind frames
  const wallArcLen = (count + 3) * angleStep;
  const wallGeo = new THREE.CylinderGeometry(
    arcRadius + 0.85,
    arcRadius + 0.85,
    4.6,
    72,
    1,
    true,
    Math.PI - 0.55,
    wallArcLen
  );
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0d1526,
    roughness: 0.72,
    metalness: 0.25,
    side: THREE.BackSide,
  });
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.set(0, 0.2, arcRadius);
  scene.add(wall);

  // Brass framed photographic panels
  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');
  const frameBrassMat = new THREE.MeshStandardMaterial({
    color: 0xd4b072,
    roughness: 0.28,
    metalness: 0.84,
  });
  const frameBackMat = new THREE.MeshStandardMaterial({
    color: 0x101726,
    roughness: 0.7,
    metalness: 0.3,
  });

  const frameGroups = [];
  const clickableMeshes = [];
  const loadedTextures = [];

  galleryHotels.forEach((hotel, idx) => {
    const angle = idx * angleStep;
    const grp = new THREE.Group();
    const x = Math.sin(angle) * arcRadius;
    const z = -Math.cos(angle) * arcRadius + arcRadius;
    grp.position.set(x, -0.34, z);
    // Face inward toward the center of the arc
    grp.rotation.y = -angle;

    // Backing panel
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.26, 1.96, 0.08), frameBackMat);
    grp.add(back);

    // Brass border bars (top, bottom, left, right)
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(3.34, 0.06, 0.12), frameBrassMat);
    barTop.position.y = 0.99;
    const barBot = barTop.clone();
    barBot.position.y = -0.99;
    const barLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.04, 0.12), frameBrassMat);
    barLeft.position.x = -1.64;
    const barRight = barLeft.clone();
    barRight.position.x = 1.64;
    grp.add(barTop, barBot, barLeft, barRight);

    // Photograph surface
    const tex = texLoader.load(hotel.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    loadedTextures.push(tex);
    const photoMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.32,
      metalness: 0.05,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: 0.42,
    });
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.82), photoMat);
    photo.position.z = 0.05;
    photo.userData.hotelIndex = idx;
    photo.userData.hotel = hotel;
    grp.add(photo);
    clickableMeshes.push(photo);

    // Soft downward reflection shadow/glow mirror strip on floor
    const reflMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.14,
    });
    const refl = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.4), reflMat);
    refl.rotation.x = -Math.PI / 2;
    refl.position.set(0, -2.18, 0.9);
    grp.add(refl);

    scene.add(grp);
    frameGroups.push({ grp, photoMat, angle, hotel, idx });
  });

  // Floating golden bokeh dust particles
  const pCount = 260;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const a = -0.4 + Math.random() * ((count + 1) * angleStep);
    const r = arcRadius - 5.5 + Math.random() * 6.0;
    pPos[i * 3] = Math.sin(a) * r;
    pPos[i * 3 + 1] = -1.8 + Math.random() * 4.4;
    pPos[i * 3 + 2] = -Math.cos(a) * r + arcRadius;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const bokehTex = createBokehTexture();
  const pMat = new THREE.PointsMaterial({
    map: bokehTex,
    size: 0.16,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let targetIdx = 0;
  let currentIdx = 0;
  let lastReportedIdx = -1;

  function goToIndex(idx) {
    targetIdx = Math.max(0, Math.min(count - 1, idx));
    reportActive(Math.round(targetIdx));
  }

  function reportActive(i) {
    if (i === lastReportedIdx) return;
    lastReportedIdx = i;
    const h = galleryHotels[i];
    if (h) {
      onSelectHotel?.(h);
      onStateChange?.({ type: 'corridorIndex', index: i, total: count, hotel: h });
    }
  }

  reportActive(0);

  // Drag / wheel / click interactions
  let isDragging = false;
  let startX = 0;
  let prevX = 0;
  let pointerXNorm = 0;
  let pointerYNorm = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const onPointerDown = (e) => {
    isDragging = true;
    startX = prevX = e.clientX;
  };
  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    pointerXNorm = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerYNorm = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    prevX = e.clientX;
    targetIdx = Math.max(0, Math.min(count - 1, targetIdx - dx * 0.0048));
    reportActive(Math.round(targetIdx));
  };
  const onPointerUp = (e) => {
    if (isDragging && Math.abs(e.clientX - startX) < 6) {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.hotelIndex;
        if (Math.abs(hitIdx - targetIdx) < 0.45) {
          onOpenHotel?.(hits[0].object.userData.hotel);
        } else {
          goToIndex(hitIdx);
        }
      }
    }
    isDragging = false;
  };
  const onWheel = (e) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetIdx = Math.max(0, Math.min(count - 1, targetIdx + delta * 0.0016));
    reportActive(Math.round(targetIdx));
  };

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  container.addEventListener('wheel', onWheel, { passive: true });

  return {
    scene,
    camera,
    setLang() {},
    setSubState(action, value) {
      if (action === 'corridorPrev') goToIndex(Math.round(targetIdx) - 1);
      if (action === 'corridorNext') goToIndex(Math.round(targetIdx) + 1);
      if (action === 'corridorGoTo') goToIndex(value);
    },
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    update(dt, elapsed, motionScale) {
      if (!isDragging) {
        // Soft snap toward nearest integer frame when idle
        const snapped = Math.round(targetIdx);
        targetIdx += (snapped - targetIdx) * Math.min(1, dt * 2.5);
      }
      currentIdx += (targetIdx - currentIdx) * Math.min(1, dt * 5.2);

      const activeAngle = currentIdx * angleStep;
      const camRadius = arcRadius - 5.6;
      const camAngle = activeAngle - 0.06;

      const camX = Math.sin(camAngle) * camRadius + pointerXNorm * 0.14;
      const camZ = -Math.cos(camAngle) * camRadius + arcRadius;
      const camY = 0.24 - pointerYNorm * 0.08;
      camera.position.set(camX, camY, camZ);

      const lookAngle = activeAngle + 0.05;
      const lookX = Math.sin(lookAngle) * arcRadius;
      const lookZ = -Math.cos(lookAngle) * arcRadius + arcRadius;
      camera.lookAt(lookX, 0.02, lookZ);

      // Move overhead gallery spotlight to illuminate current frame
      spotLight.position.set(
        Math.sin(activeAngle) * (arcRadius - 2.2),
        3.9,
        -Math.cos(activeAngle) * (arcRadius - 2.2) + arcRadius
      );
      spotLight.target.position.set(
        Math.sin(activeAngle) * arcRadius,
        -0.34,
        -Math.cos(activeAngle) * arcRadius + arcRadius
      );

      // Gentle levitation & brightness emphasis for active frame
      frameGroups.forEach(({ grp, photoMat, idx }) => {
        const dist = Math.abs(idx - currentIdx);
        const focus = Math.max(0, 1 - dist * 0.85);
        grp.position.y = -0.34 + Math.sin(elapsed * 1.1 + idx) * 0.04 * motionScale + focus * 0.07;
        photoMat.emissiveIntensity = 0.34 + focus * 0.42;
      });

      particles.position.y = Math.sin(elapsed * 0.35 * motionScale) * 0.12;
    },
    dispose() {
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      loadedTextures.forEach((t) => t.dispose());
      bokehTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      wallGeo.dispose();
      wallMat.dispose();
      pGeo.dispose();
      pMat.dispose();
    },
  };
}
