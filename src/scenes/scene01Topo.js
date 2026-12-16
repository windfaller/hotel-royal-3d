import * as THREE from 'three';

// Accurate simplified normalized polygon for Taiwan island (x: -1.1..1.1, z: -2.4..2.4)
const TAIWAN_POLY = [
  [0.24, -2.32], [0.58, -2.18], [0.88, -1.92], [0.82, -1.68], [0.95, -1.45],
  [0.92, -1.02], [0.80, -0.45], [0.70, 0.15], [0.58, 0.72], [0.46, 1.25],
  [0.26, 1.78], [0.16, 2.25], [0.02, 2.38], [-0.14, 2.15], [-0.26, 1.82],
  [-0.58, 1.56], [-0.88, 1.32], [-1.06, 0.96], [-1.08, 0.45], [-0.94, -0.05],
  [-0.72, -0.52], [-0.52, -0.96], [-0.30, -1.42], [-0.08, -1.86], [0.05, -2.18],
];

function pointInPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1];
    const xj = poly[j][0], zj = poly[j][1];
    const intersect = ((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-6) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToPoly(x, z, poly) {
  let minD = 999;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const ax = poly[j][0], az = poly[j][1];
    const bx = poly[i][0], bz = poly[i][1];
    const dx = bx - ax, dz = bz - az;
    const lenSq = dx * dx + dz * dz;
    let t = lenSq > 0 ? ((x - ax) * dx + (z - az) * dz) / lenSq : 0;
    t = Math.max(0, Math.min(1, t));
    const px = ax + t * dx, pz = az + t * dz;
    const d = Math.hypot(x - px, z - pz);
    if (d < minD) minD = d;
  }
  return minD;
}

function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function noise2(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm(x, z) {
  let v = 0, amp = 0.5;
  for (let i = 0; i < 4; i++) {
    v += amp * noise2(x, z);
    x *= 2.07;
    z *= 2.07;
    amp *= 0.5;
  }
  return v;
}

function getElevation(x, z) {
  if (!pointInPoly(x, z, TAIWAN_POLY)) return 0;
  const edge = distToPoly(x, z, TAIWAN_POLY);
  const coastFade = Math.min(1, edge / 0.28);
  // Central mountain spine shifted slightly east
  const spineDist = Math.abs(x - (0.18 - z * 0.08));
  const spine = Math.exp(-spineDist * spineDist * 3.8);
  // Yushan & Snow Mountain peaks
  const yushan = Math.exp(-((x - 0.12) ** 2 + (z - 0.25) ** 2) * 3.5) * 0.55;
  const xueshan = Math.exp(-((x - 0.34) ** 2 + (z + 0.85) ** 2) * 4.2) * 0.42;
  const datun = Math.exp(-((x - 0.30) ** 2 + (z + 2.02) ** 2) * 14.0) * 0.28;
  const ridge = fbm(x * 3.2 + 4.1, z * 3.2 - 1.7) * 0.42;
  return 0.08 + coastFade * (0.14 + spine * 0.62 + yushan + xueshan + datun + ridge * spine);
}

function createSoftGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255, 240, 210, 0.85)');
  g.addColorStop(0.35, 'rgba(212, 180, 124, 0.32)');
  g.addColorStop(1, 'rgba(212, 180, 124, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createScene01Topo({ container, hotels, onSelectHotel }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090c11);
  scene.fog = new THREE.FogExp2(0x090c11, 0.075);

  const camera = new THREE.PerspectiveCamera(36, container.clientWidth / container.clientHeight, 0.1, 60);
  const targetSpherical = { theta: 0.34, phi: 0.88, radius: 8.1 };
  const currentSpherical = { ...targetSpherical };
  const targetLookAt = new THREE.Vector3(-0.68, 0.12, -0.05);
  const currentLookAt = targetLookAt.clone();

  // Subtle bathymetric grid plane
  const gridGeo = new THREE.PlaneGeometry(18, 18, 48, 48);
  gridGeo.rotateX(-Math.PI / 2);
  const gridMat = new THREE.MeshBasicMaterial({
    color: 0x1c2533,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const gridMesh = new THREE.Mesh(gridGeo, gridMat);
  gridMesh.position.y = -0.04;
  scene.add(gridMesh);

  // Build Taiwan 3D Topographic Relief Mesh
  const segX = 110;
  const segZ = 155;
  const terrainGeo = new THREE.PlaneGeometry(3.4, 5.4, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const elevations = new Float32Array(pos.count);
  const masks = new Float32Array(pos.count);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const inside = pointInPoly(x, z, TAIWAN_POLY);
    const h = inside ? getElevation(x, z) : -0.03;
    pos.setY(i, h);
    elevations[i] = Math.max(0, h);
    masks[i] = inside ? 1.0 : 0.0;
  }
  terrainGeo.setAttribute('aElev', new THREE.BufferAttribute(elevations, 1));
  terrainGeo.setAttribute('aMask', new THREE.BufferAttribute(masks, 1));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uLightDir: { value: new THREE.Vector3(0.55, 0.78, 0.35).normalize() },
    },
    vertexShader: `
      attribute float aElev;
      attribute float aMask;
      varying float vElev;
      varying float vMask;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      void main() {
        vElev = aElev;
        vMask = aMask;
        vNormal = normalize(normalMatrix * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uLightDir;
      varying float vElev;
      varying float vMask;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      void main() {
        if (vMask < 0.15) discard;
        float diff = max(dot(normalize(vNormal), uLightDir), 0.0);
        vec3 baseDark = vec3(0.08, 0.10, 0.13);
        vec3 midBronze = vec3(0.24, 0.21, 0.16);
        vec3 peakWarm = vec3(0.42, 0.34, 0.22);
        vec3 col = mix(baseDark, midBronze, smoothstep(0.08, 0.55, vElev));
        col = mix(col, peakWarm, smoothstep(0.55, 1.15, vElev));
        col *= (0.48 + 0.75 * diff);

        // Golden contour isolines
        float contourFreq = 16.0;
        float f = fract(vElev * contourFreq);
        float line = smoothstep(0.06, 0.0, f) + smoothstep(0.94, 1.0, f);
        // Subtle animated pulse wave along latitude
        float scan = 0.5 + 0.5 * sin(vWorldPos.z * 2.2 - uTime * 1.1);
        vec3 gold = vec3(0.87, 0.74, 0.49);
        col = mix(col, gold, line * (0.42 + 0.22 * scan));

        // Coastal rim highlight
        float coastRim = smoothstep(0.14, 0.08, vElev) * smoothstep(0.2, 0.6, vMask);
        col += gold * coastRim * 0.45;

        gl_FragColor = vec4(col, smoothstep(0.15, 0.45, vMask));
      }
    `,
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  scene.add(terrainMesh);

  // Golden coastline outline ribbon
  const coastPts = TAIWAN_POLY.map(([x, z]) => new THREE.Vector3(x, 0.06, z));
  coastPts.push(coastPts[0].clone());
  const coastGeo = new THREE.BufferGeometry().setFromPoints(coastPts);
  const coastMat = new THREE.LineBasicMaterial({ color: 0xd9b87a, transparent: true, opacity: 0.75 });
  const coastLine = new THREE.Line(coastGeo, coastMat);
  scene.add(coastLine);

  // Celestial compass rings around the island
  const ringGroup = new THREE.Group();
  [2.55, 2.92].forEach((r, idx) => {
    const rGeo = new THREE.RingGeometry(r, r + (idx === 0 ? 0.012 : 0.006), 120);
    rGeo.rotateX(-Math.PI / 2);
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xd4b47c,
      transparent: true,
      opacity: idx === 0 ? 0.26 : 0.14,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(rGeo, rMat);
    m.position.y = 0.02;
    ringGroup.add(m);
  });
  scene.add(ringGroup);

  // Atmospheric thermal mist particles
  const mistCount = 160;
  const mistPos = new Float32Array(mistCount * 3);
  const mistSeeds = new Float32Array(mistCount);
  for (let i = 0; i < mistCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.random() * 1.4;
    mistPos[i * 3] = Math.cos(angle) * rad * 0.7;
    mistPos[i * 3 + 1] = 0.25 + Math.random() * 1.1;
    mistPos[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
    mistSeeds[i] = Math.random() * Math.PI * 2;
  }
  const mistGeo = new THREE.BufferGeometry();
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
  const glowTex = createSoftGlowTexture();
  const mistMat = new THREE.PointsMaterial({
    map: glowTex,
    size: 0.38,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mistPoints = new THREE.Points(mistGeo, mistMat);
  scene.add(mistPoints);

  // Destination 3D Beacons (6 Taiwan hotels)
  const taiwanHotels = hotels.filter((h) => h.brand !== 'Worldwide');
  const pinGroup = new THREE.Group();
  const pinMeshes = [];
  const pinRings = [];
  const labelLayer = document.createElement('div');
  labelLayer.className = 'scene-3d-labels';
  container.appendChild(labelLayer);

  const labelEls = [];
  let activeHotelId = taiwanHotels[0].id;
  let currentLang = 'zh';

  taiwanHotels.forEach((hotel) => {
    const { x, z } = hotel.mapPos;
    const y = Math.max(0.18, getElevation(x, z));

    // Vertical light stem
    const stemGeo = new THREE.CylinderGeometry(0.008, 0.014, 0.42, 8);
    const stemMat = new THREE.MeshBasicMaterial({
      color: 0xe8c98f,
      transparent: true,
      opacity: 0.75,
    });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.set(x, y + 0.21, z);
    stem.userData.hotelId = hotel.id;
    pinGroup.add(stem);

    // Glowing orb head
    const orbGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const orbMat = new THREE.MeshBasicMaterial({ color: 0xffe4b0 });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    orb.position.set(x, y + 0.44, z);
    orb.userData.hotelId = hotel.id;
    pinGroup.add(orb);
    pinMeshes.push(orb);

    // Ground pulse ring
    const pRingGeo = new THREE.RingGeometry(0.05, 0.085, 32);
    pRingGeo.rotateX(-Math.PI / 2);
    const pRingMat = new THREE.MeshBasicMaterial({
      color: 0xe6c17d,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
    });
    const pRing = new THREE.Mesh(pRingGeo, pRingMat);
    pRing.position.set(x, y + 0.03, z);
    pRing.userData.hotelId = hotel.id;
    pinGroup.add(pRing);
    pinRings.push(pRing);

    // HTML Projected Pin Button
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'map-pin-label';
    btn.dataset.hotelId = hotel.id;
    btn.innerHTML = `<span class="pin-dot"></span><span class="pin-text">${hotel.zh.region}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      focusHotel(hotel.id);
    });
    labelLayer.appendChild(btn);
    labelEls.push({
      hotel,
      el: btn,
      worldPos: new THREE.Vector3(x, y + 0.56, z),
    });
  });
  scene.add(pinGroup);

  function focusHotel(id, isInitial = false) {
    activeHotelId = id;
    const h = taiwanHotels.find((item) => item.id === id);
    if (!h) return;
    if (isInitial) {
      targetLookAt.set(-0.68, 0.12, -0.05);
      targetSpherical.radius = 8.1;
    } else {
      targetLookAt.set(-0.58 + h.mapPos.x * 0.22, 0.15, h.mapPos.z * 0.25);
      targetSpherical.radius = 7.25;
    }
    labelEls.forEach(({ hotel, el }) => {
      el.classList.toggle('is-active', hotel.id === id);
    });
    onSelectHotel?.(h);
  }

  // Set initial active pin state
  focusHotel(activeHotelId, true);

  // Orbit drag & wheel controls
  let isDragging = false;
  let prevX = 0, prevY = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const onPointerDown = (e) => {
    if (e.target.closest('.map-pin-label')) return;
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onPointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    targetSpherical.theta -= dx * 0.0055;
    targetSpherical.phi = Math.max(0.45, Math.min(1.28, targetSpherical.phi - dy * 0.0045));
  };
  const onPointerUp = (e) => {
    if (isDragging && Math.hypot(e.clientX - prevX, e.clientY - prevY) < 4) {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinMeshes);
      if (hits.length > 0 && hits[0].object.userData.hotelId) {
        focusHotel(hits[0].object.userData.hotelId);
      }
    }
    isDragging = false;
  };
  const onWheel = (e) => {
    targetSpherical.radius = Math.max(4.4, Math.min(9.2, targetSpherical.radius + e.deltaY * 0.003));
  };

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  container.addEventListener('wheel', onWheel, { passive: true });

  const projVec = new THREE.Vector3();

  return {
    scene,
    camera,
    setLang(lang) {
      currentLang = lang;
      labelEls.forEach(({ hotel, el }) => {
        const span = el.querySelector('.pin-text');
        if (span) span.textContent = hotel[currentLang].region;
      });
    },
    setSubState(action, value) {
      if (action === 'selectHotel') focusHotel(value);
      if (action === 'resetOrbit') {
        targetSpherical.theta = 0.34;
        targetSpherical.phi = 0.88;
        targetSpherical.radius = 8.1;
        targetLookAt.set(-0.68, 0.12, -0.05);
      }
    },
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    update(dt, elapsed, motionScale) {
      terrainMat.uniforms.uTime.value = elapsed;
      if (!isDragging) {
        targetSpherical.theta += dt * 0.045 * motionScale;
      }

      const lerpFactor = Math.min(1, dt * 4.5);
      currentSpherical.theta += (targetSpherical.theta - currentSpherical.theta) * lerpFactor;
      currentSpherical.phi += (targetSpherical.phi - currentSpherical.phi) * lerpFactor;
      currentSpherical.radius += (targetSpherical.radius - currentSpherical.radius) * lerpFactor;
      currentLookAt.lerp(targetLookAt, lerpFactor);

      camera.position.set(
        currentLookAt.x + currentSpherical.radius * Math.sin(currentSpherical.phi) * Math.sin(currentSpherical.theta),
        currentLookAt.y + currentSpherical.radius * Math.cos(currentSpherical.phi),
        currentLookAt.z + currentSpherical.radius * Math.sin(currentSpherical.phi) * Math.cos(currentSpherical.theta)
      );
      camera.lookAt(currentLookAt);

      ringGroup.rotation.y = elapsed * 0.04 * motionScale;

      // Animate mist drift
      const mp = mistGeo.attributes.position;
      for (let i = 0; i < mistCount; i++) {
        let y = mp.getY(i) + dt * 0.07 * motionScale;
        if (y > 1.5) y = 0.25;
        mp.setY(i, y);
        mp.setX(i, mp.getX(i) + Math.sin(elapsed * 0.5 + mistSeeds[i]) * 0.0008 * motionScale);
      }
      mp.needsUpdate = true;

      // Animate pin rings
      pinRings.forEach((ring, idx) => {
        const isAct = ring.userData.hotelId === activeHotelId;
        const p = (elapsed * (isAct ? 1.1 : 0.55) + idx * 0.35) % 1;
        const s = 1 + p * (isAct ? 2.4 : 1.4);
        ring.scale.set(s, s, 1);
        ring.material.opacity = (1 - p) * (isAct ? 0.9 : 0.45);
      });

      // Project 3D pin labels to screen
      const w = container.clientWidth;
      const h = container.clientHeight;
      labelEls.forEach(({ worldPos, el }) => {
        projVec.copy(worldPos).project(camera);
        if (projVec.z > 1) {
          el.style.opacity = '0';
          return;
        }
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = '1';
      });
    },
    dispose() {
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      labelLayer.remove();
      terrainGeo.dispose();
      terrainMat.dispose();
      gridGeo.dispose();
      gridMat.dispose();
      coastGeo.dispose();
      coastMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      glowTex.dispose();
    },
  };
}
