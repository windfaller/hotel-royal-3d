import * as THREE from 'three';

function createWoodTexture(baseHex = '#c59c6c', grainHex = '#9e7446') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = grainHex;
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 64; i++) {
    ctx.beginPath();
    const y = (i / 64) * 256;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(i) * 4, 170, y - Math.cos(i) * 4, 256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createTatamiTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d3cca8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#c4bc96';
  for (let y = 0; y < 256; y += 4) {
    ctx.fillRect(0, y, 256, 1.5);
  }
  // Dark cloth borders
  ctx.strokeStyle = '#5f6b54';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 248);
  ctx.strokeRect(132, 4, 120, 248);
  return new THREE.CanvasTexture(c);
}

function createConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d8d3c9';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const shade = 195 + Math.floor(Math.random() * 30);
    ctx.fillStyle = `rgb(${shade},${shade - 3},${shade - 8})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  ctx.strokeStyle = 'rgba(130,124,115,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.stroke();
  return new THREE.CanvasTexture(c);
}

function createSteamTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createScene03Diorama({ container, onStateChange }) {
  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(0xefece6);
  scene.background = bgColor;

  const camera = new THREE.PerspectiveCamera(31, container.clientWidth / container.clientHeight, 0.1, 80);
  const targetSpherical = { theta: 0.72, phi: 1.04, radius: 12.2 };
  const currentSpherical = { ...targetSpherical };
  const targetLookAt = new THREE.Vector3(0.75, 0.25, 0);
  const currentLookAt = targetLookAt.clone();

  // Lighting rig for Day / Dusk / Night transitions
  const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xb8afa3, 1.05);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.9);
  sunLight.position.set(7, 11, 6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 25;
  sunLight.shadow.camera.left = -5;
  sunLight.shadow.camera.right = 5;
  sunLight.shadow.camera.top = 5;
  sunLight.shadow.camera.bottom = -5;
  sunLight.shadow.bias = -0.001;
  scene.add(sunLight);

  const warmSuiteLight = new THREE.PointLight(0xffb463, 0.6, 6.5, 1.6);
  warmSuiteLight.position.set(0.7, 1.95, -0.35);
  scene.add(warmSuiteLight);

  const atriumSpot = new THREE.PointLight(0xffd296, 0.75, 6.0, 1.5);
  atriumSpot.position.set(0.35, 0.35, 0.25);
  scene.add(atriumSpot);

  const poolGlowLight = new THREE.PointLight(0x6dd5c7, 0.45, 3.8, 1.7);
  poolGlowLight.position.set(-1.1, 1.35, -0.8);
  scene.add(poolGlowLight);

  // Studio floor shadow catcher
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -1.25;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // Shared materials
  const woodTex = createWoodTexture();
  const darkWoodTex = createWoodTexture('#7b5737', '#583b22');
  const tatamiTex = createTatamiTexture();
  const concreteTex = createConcreteTexture();

  const matConcrete = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.85, metalness: 0.04 });
  const matPlaster = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.88 });
  const matHinoki = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.58, metalness: 0.05 });
  const matDarkOak = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.52 });
  const matStone = new THREE.MeshStandardMaterial({ color: 0x52575a, roughness: 0.68 });
  const matTatami = new THREE.MeshStandardMaterial({ map: tatamiTex, roughness: 0.92 });
  const matBronze = new THREE.MeshStandardMaterial({ color: 0x9c7b4f, roughness: 0.35, metalness: 0.72 });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdff2f2,
    transparent: true,
    opacity: 0.28,
    roughness: 0.08,
    metalness: 0.1,
  });
  const matShoji = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: 0xffc67c,
    emissiveIntensity: 0.18,
    roughness: 0.9,
  });
  const matFoliage = new THREE.MeshStandardMaterial({ color: 0x526e4e, roughness: 0.85 });

  const model = new THREE.Group();
  scene.add(model);

  const addBox = (w, h, d, mat, x, y, z, parent = model) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // === BASE & LOWER FLOOR: ART GALLERY ATRIUM ===
  addBox(4.4, 0.2, 4.4, matConcrete, 0, -1.12, 0); // Base plinth
  addBox(4.2, 0.06, 4.2, matPlaster, 0, -0.99, 0); // Travertine floor

  // Back L-shaped architectural walls (lower + upper height)
  addBox(4.4, 3.6, 0.18, matConcrete, 0, 0.72, -2.11); // Back wall (-Z)
  addBox(0.18, 3.6, 4.4, matConcrete, -2.11, 0.72, 0); // Left wall (-X)

  // Mid floor slab with open atrium skylight cutout
  addBox(4.3, 0.2, 2.5, matConcrete, 0, 0.78, -0.88);
  addBox(2.05, 0.2, 1.85, matConcrete, -1.12, 0.78, 1.2);
  addBox(1.8, 0.2, 0.45, matConcrete, 1.2, 0.78, 1.9);

  // Structural oak columns on ground floor
  addBox(0.24, 1.75, 0.24, matHinoki, 1.85, -0.1, 1.85);
  addBox(0.24, 1.75, 0.24, matHinoki, 1.85, -0.1, 0.1);
  addBox(0.24, 1.75, 0.24, matHinoki, -0.25, -0.1, 1.85);

  // Sculptural ribbon artwork in Art Atrium
  addBox(0.75, 0.48, 0.75, matPlaster, 0.35, -0.72, 0.45);
  const sculpture = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.28, 0.09, 96, 16, 2, 3),
    new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.38, metalness: 0.12 })
  );
  sculpture.position.set(0.35, -0.05, 0.45);
  sculpture.castShadow = true;
  model.add(sculpture);

  // Framed paintings on gallery back wall
  const artColors = [0xc9a36b, 0x5c7265, 0xb26a4b];
  artColors.forEach((col, i) => {
    const ax = -0.3 + i * 0.92;
    addBox(0.68, 0.82, 0.04, matDarkOak, ax, -0.08, -1.99);
    addBox(0.58, 0.72, 0.05, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }), ax, -0.08, -1.975);
  });

  // Architectural floating staircase on left-front ascending to upper floor
  for (let i = 0; i < 10; i++) {
    addBox(0.75, 0.06, 0.22, matHinoki, -1.55, -0.82 + i * 0.165, 1.45 - i * 0.21);
  }

  // === UPPER FLOOR: HINOKI ONSEN & TATAMI SUITE ===
  // Hinoki hot-spring tub (left rear)
  addBox(1.8, 0.52, 1.65, matHinoki, -1.05, 1.14, -1.12);
  addBox(1.52, 0.46, 1.38, matStone, -1.05, 1.18, -1.12);

  // Animated thermal water surface
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uNight: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uNight;
      varying vec2 vUv;
      void main() {
        float w1 = sin(vUv.x * 16.0 + uTime * 1.8) * cos(vUv.y * 14.0 - uTime * 1.4);
        float w2 = sin((vUv.x + vUv.y) * 22.0 - uTime * 2.2);
        float caustic = smoothstep(0.25, 0.95, 0.5 + 0.35 * w1 + 0.2 * w2);
        vec3 dayWater = vec3(0.42, 0.67, 0.64);
        vec3 nightWater = vec3(0.22, 0.62, 0.60);
        vec3 col = mix(dayWater, nightWater, uNight) + vec3(0.22, 0.28, 0.24) * caustic;
        gl_FragColor = vec4(col, 0.88);
      }
    `,
  });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.28), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(-1.05, 1.42, -1.12);
  model.add(waterMesh);

  // Hinoki spout
  addBox(0.18, 0.14, 0.34, matHinoki, -1.85, 1.56, -1.12);

  // Hinoki vertical louver divider screen
  for (let i = 0; i < 11; i++) {
    addBox(0.035, 1.48, 0.08, matHinoki, -0.05, 1.62, -1.9 + i * 0.155);
  }

  // Tatami suite platform (upper right)
  addBox(1.95, 0.12, 2.05, matTatami, 1.02, 0.94, -0.95);
  // Low tea table & cushions
  addBox(0.75, 0.24, 0.52, matDarkOak, 1.02, 1.12, -0.82);
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), matStone);
  teapot.position.set(1.02, 1.3, -0.82);
  model.add(teapot);
  // Glowing shoji back panel
  addBox(1.5, 1.35, 0.05, matShoji, 1.05, 1.68, -1.98);
  // Minimalist bed & warm lantern
  addBox(1.15, 0.2, 0.85, matPlaster, 1.25, 1.1, -1.52);
  addBox(0.32, 0.1, 0.18, matConcrete, 1.55, 1.24, -1.78);
  addBox(0.32, 0.1, 0.18, matConcrete, 1.02, 1.24, -1.78);

  // Balcony glass partition & terrace lounge
  const glassWall = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.3, 0.04), matGlass);
  glassWall.position.set(1.02, 1.55, 0.18);
  model.add(glassWall);
  addBox(1.95, 0.06, 0.06, matDarkOak, 1.02, 2.2, 0.18);

  // Balcony parapet & greenery planters
  addBox(1.9, 0.42, 0.12, matConcrete, 1.15, 1.08, 2.02);
  const planter = addBox(0.45, 0.28, 0.45, matStone, 1.78, 1.04, 1.55);
  for (let i = 0; i < 4; i++) {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + i * 0.02, 1), matFoliage);
    bush.position.set(1.75 + (i % 2) * 0.12 - 0.06, 1.34 + Math.floor(i / 2) * 0.12, 1.55 + (i % 2) * 0.08);
    bush.castShadow = true;
    model.add(bush);
  }
  // Bonsai near bath
  addBox(0.32, 0.12, 0.24, matStone, -0.35, 0.94, 0.22);
  const bonsai = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 1), matFoliage);
  bonsai.scale.set(1.3, 0.7, 1.1);
  bonsai.position.set(-0.35, 1.22, 0.22);
  model.add(bonsai);

  // Rising onsen steam particles
  const steamCount = 28;
  const steamPositions = new Float32Array(steamCount * 3);
  const steamPhases = new Float32Array(steamCount);
  for (let i = 0; i < steamCount; i++) {
    steamPositions[i * 3] = -1.05 + (Math.random() - 0.5) * 1.1;
    steamPositions[i * 3 + 1] = 1.48 + Math.random() * 0.9;
    steamPositions[i * 3 + 2] = -1.12 + (Math.random() - 0.5) * 0.95;
    steamPhases[i] = Math.random() * Math.PI * 2;
  }
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
  const steamTex = createSteamTexture();
  const steamMat = new THREE.PointsMaterial({
    map: steamTex,
    size: 0.42,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  model.add(steamPoints);

  // 3D Hotspots
  const HOTSPOTS = [
    {
      id: 'onsen',
      pos: new THREE.Vector3(-1.05, 1.62, -1.12),
      cam: { theta: 0.55, phi: 0.96, radius: 8.4 },
      look: new THREE.Vector3(-0.7, 1.1, -0.7),
      zh: { tag: '01 檜木湯池', title: '42°C 景觀白磺檜木風呂', desc: '嚴選台灣檜木格柵引進自然山風與柔光，結合原石湯池與恆溫美人泉水，獨享不被打擾的私密湯浴。' },
      en: { tag: '01 HINOKI ONSEN', title: '42°C Geothermal Hinoki Bath', desc: 'Hand-joined Taiwanese cypress louvers filter daylight across a sunken volcanic stone bath fed by natural thermal springs.' },
    },
    {
      id: 'atrium',
      pos: new THREE.Vector3(0.35, 0.05, 0.45),
      cam: { theta: 0.95, phi: 1.22, radius: 8.6 },
      look: new THREE.Vector3(0.2, -0.1, 0.2),
      zh: { tag: '02 藝術中庭', title: '旅店中的當代美術館', desc: '挑高雙層中庭以清水模與溫潤木質交織，每季邀請藝術家策展雕塑與畫作，讓旅途漫步皆是美學對話。' },
      en: { tag: '02 ART ATRIUM', title: 'Gallery Within the Hotel', desc: 'A double-height concrete and warm oak atrium hosting seasonal contemporary sculptures and curated Taiwanese artworks.' },
    },
    {
      id: 'tatami',
      pos: new THREE.Vector3(1.02, 1.48, -0.82),
      cam: { theta: -0.35, phi: 1.02, radius: 8.5 },
      look: new THREE.Vector3(0.7, 1.05, -0.5),
      zh: { tag: '03 和室套房', title: '皇家和洋茶席景觀套房', desc: '112 平方公尺寬敞尺度，融合手織榻榻米茶席、障子光屏與綠意露台，展現老爺雋永的款待日常。' },
      en: { tag: '03 TATAMI SUITE', title: 'Royal Atrium Tatami Suite', desc: '112 m² architectural retreat pairing woven tatami tea seating, softly lit shoji panels, and a landscaped terrace.' },
    },
  ];

  const labelLayer = document.createElement('div');
  labelLayer.className = 'scene-3d-labels';
  container.appendChild(labelLayer);

  let currentLang = 'zh';
  let activeSpotId = 'onsen';
  const spotEls = HOTSPOTS.map((sp) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diorama-pin';
    btn.innerHTML = `<span class="diorama-dot"></span><span class="diorama-text">${sp.zh.tag}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectSpot(sp.id);
    });
    labelLayer.appendChild(btn);
    return { sp, el: btn };
  });

  function selectSpot(id) {
    activeSpotId = id;
    const found = HOTSPOTS.find((s) => s.id === id) || HOTSPOTS[0];
    targetSpherical.theta = found.cam.theta;
    targetSpherical.phi = found.cam.phi;
    targetSpherical.radius = found.cam.radius;
    targetLookAt.copy(found.look);
    spotEls.forEach(({ sp, el }) => el.classList.toggle('is-active', sp.id === id));
    onStateChange?.({ type: 'dioramaSpot', spot: found });
  }

  // Day / Dusk / Night presets
  const LIGHT_MODES = {
    day: {
      bg: new THREE.Color(0xefece6),
      sunColor: new THREE.Color(0xfff4e0),
      sunInt: 1.95,
      sunPos: new THREE.Vector3(7, 11, 6),
      hemiInt: 1.05,
      suiteInt: 0.4,
      atriumInt: 0.55,
      poolInt: 0.35,
      shojiInt: 0.15,
      nightFactor: 0,
    },
    dusk: {
      bg: new THREE.Color(0xdcc8b8),
      sunColor: new THREE.Color(0xff9f5a),
      sunInt: 1.45,
      sunPos: new THREE.Vector3(-8, 4.5, 5),
      hemiInt: 0.72,
      suiteInt: 1.7,
      atriumInt: 1.6,
      poolInt: 1.15,
      shojiInt: 0.65,
      nightFactor: 0.5,
    },
    night: {
      bg: new THREE.Color(0x161b26),
      sunColor: new THREE.Color(0x6d89c7),
      sunInt: 0.52,
      sunPos: new THREE.Vector3(-4, 9, -6),
      hemiInt: 0.34,
      suiteInt: 3.1,
      atriumInt: 2.8,
      poolInt: 2.2,
      shojiInt: 1.35,
      nightFactor: 1.0,
    },
  };
  let targetMode = LIGHT_MODES.day;

  // Pointer orbit controls
  let isDragging = false;
  let prevX = 0, prevY = 0;
  const onPointerDown = (e) => {
    if (e.target.closest('.diorama-pin')) return;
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
    targetSpherical.theta -= dx * 0.0065;
    targetSpherical.phi = Math.max(0.55, Math.min(1.38, targetSpherical.phi - dy * 0.005));
  };
  const onPointerUp = () => { isDragging = false; };
  const onWheel = (e) => {
    targetSpherical.radius = Math.max(6.8, Math.min(14.0, targetSpherical.radius + e.deltaY * 0.004));
  };

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  container.addEventListener('wheel', onWheel, { passive: true });

  const projVec = new THREE.Vector3();

  // Trigger initial spot card without zooming in too tightly on mount
  onStateChange?.({ type: 'dioramaSpot', spot: HOTSPOTS[0] });
  spotEls[0].el.classList.add('is-active');

  return {
    scene,
    camera,
    setLang(lang) {
      currentLang = lang;
      spotEls.forEach(({ sp, el }) => {
        const span = el.querySelector('.diorama-text');
        if (span) span.textContent = sp[currentLang].tag;
      });
    },
    setSubState(action, value) {
      if (action === 'setLighting' && LIGHT_MODES[value]) {
        targetMode = LIGHT_MODES[value];
        container.dataset.dioramaLighting = value;
      }
      if (action === 'selectSpot') selectSpot(value);
      if (action === 'resetDiorama') {
        targetSpherical.theta = 0.72;
        targetSpherical.phi = 1.04;
        targetSpherical.radius = 12.2;
        targetLookAt.set(0.75, 0.25, 0);
      }
    },
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    update(dt, elapsed, motionScale) {
      waterMat.uniforms.uTime.value = elapsed * (0.2 + 0.8 * motionScale);
      if (!isDragging) {
        targetSpherical.theta += dt * 0.08 * motionScale;
      }

      const lf = Math.min(1, dt * 4.2);
      currentSpherical.theta += (targetSpherical.theta - currentSpherical.theta) * lf;
      currentSpherical.phi += (targetSpherical.phi - currentSpherical.phi) * lf;
      currentSpherical.radius += (targetSpherical.radius - currentSpherical.radius) * lf;
      currentLookAt.lerp(targetLookAt, lf);

      camera.position.set(
        currentLookAt.x + currentSpherical.radius * Math.sin(currentSpherical.phi) * Math.sin(currentSpherical.theta),
        currentLookAt.y + currentSpherical.radius * Math.cos(currentSpherical.phi),
        currentLookAt.z + currentSpherical.radius * Math.sin(currentSpherical.phi) * Math.cos(currentSpherical.theta)
      );
      camera.lookAt(currentLookAt);

      // Smooth lighting transitions
      const lt = Math.min(1, dt * 3.0);
      bgColor.lerp(targetMode.bg, lt);
      sunLight.color.lerp(targetMode.sunColor, lt);
      sunLight.intensity += (targetMode.sunInt - sunLight.intensity) * lt;
      sunLight.position.lerp(targetMode.sunPos, lt);
      hemiLight.intensity += (targetMode.hemiInt - hemiLight.intensity) * lt;
      warmSuiteLight.intensity += (targetMode.suiteInt - warmSuiteLight.intensity) * lt;
      atriumSpot.intensity += (targetMode.atriumInt - atriumSpot.intensity) * lt;
      poolGlowLight.intensity += (targetMode.poolInt - poolGlowLight.intensity) * lt;
      matShoji.emissiveIntensity += (targetMode.shojiInt - matShoji.emissiveIntensity) * lt;
      waterMat.uniforms.uNight.value += (targetMode.nightFactor - waterMat.uniforms.uNight.value) * lt;

      // Subtle sculpture rotation & rising steam
      sculpture.rotation.y += dt * 0.25 * motionScale;
      const spAttr = steamGeo.attributes.position;
      for (let i = 0; i < steamCount; i++) {
        let y = spAttr.getY(i) + dt * 0.24 * motionScale;
        if (y > 2.45) y = 1.46;
        spAttr.setY(i, y);
        spAttr.setX(i, spAttr.getX(i) + Math.sin(elapsed * 1.1 + steamPhases[i]) * 0.0014 * motionScale);
      }
      spAttr.needsUpdate = true;

      // Project 3D hotspot pins
      const w = container.clientWidth;
      const h = container.clientHeight;
      spotEls.forEach(({ sp, el }) => {
        projVec.copy(sp.pos).project(camera);
        if (projVec.z > 1) {
          el.style.opacity = '0';
          return;
        }
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = '1';
      });
    },
    dispose() {
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      delete container.dataset.dioramaLighting;
      labelLayer.remove();
      woodTex.dispose();
      darkWoodTex.dispose();
      tatamiTex.dispose();
      concreteTex.dispose();
      steamTex.dispose();
      steamGeo.dispose();
      steamMat.dispose();
      waterMat.dispose();
    },
  };
}
