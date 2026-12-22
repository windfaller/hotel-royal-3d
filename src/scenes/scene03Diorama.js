import * as THREE from 'three';
import { SCENE_ASSETS } from '../data/hotels.js';

function createSteamTexture() {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  g.addColorStop(0, 'rgba(255, 252, 245, 0.55)');
  g.addColorStop(0.5, 'rgba(255, 250, 240, 0.2)');
  g.addColorStop(1, 'rgba(255, 250, 240, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 96);
  return new THREE.CanvasTexture(c);
}

export function createScene03Diorama({ container, onStateChange }) {
  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(0xeae6de);
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(0xeae6de, 0.022);

  const camera = new THREE.PerspectiveCamera(34, container.clientWidth / container.clientHeight, 0.1, 100);

  // Camera starts at an architectural 3/4 view showcasing the unfolded 3D room + Yilan panorama,
  // and can smoothly rotate up to 2D Top-Down Blueprint (phi ~ 0.06) or down into the suite!
  const targetSpherical = { theta: 0.42, phi: 1.06, radius: 9.8 };
  const currentSpherical = { theta: 0.0, phi: 0.22, radius: 10.8 }; // Graceful opening rotation from floor plan -> 3D room!
  const targetLookAt = new THREE.Vector3(0.55, 0.55, 0.15);
  const currentLookAt = new THREE.Vector3(0.4, 0.0, 0.0);

  // Unfold factor: 0 = flat 2D architectural floor plan, 1 = full extruded 3D room + panoramic view
  let targetUnfold = 1.0;
  let currentUnfold = 0.05;
  let manualUnfoldLock = false;

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0xb8ad9c, 1.1);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff2dc, 1.85);
  sunLight.position.set(6, 10, 7);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.left = -5;
  sunLight.shadow.camera.right = 5;
  sunLight.shadow.camera.top = 5;
  sunLight.shadow.camera.bottom = -5;
  sunLight.shadow.bias = -0.0008;
  scene.add(sunLight);

  const interiorWarmLight = new THREE.PointLight(0xffbd70, 0.85, 8.5, 1.5);
  interiorWarmLight.position.set(0.5, 1.65, -0.4);
  scene.add(interiorWarmLight);

  const onsenGlowLight = new THREE.PointLight(0x7be0d6, 0.45, 4.5, 1.6);
  onsenGlowLight.position.set(-1.35, 0.75, 0.85);
  scene.add(onsenGlowLight);

  // Load high-resolution architectural textures
  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');

  const floorplanTex = texLoader.load(SCENE_ASSETS.suiteFloorplan);
  floorplanTex.colorSpace = THREE.SRGBColorSpace;
  floorplanTex.anisotropy = 8;

  const wallHinokiTex = texLoader.load(SCENE_ASSETS.roomWallHinoki);
  wallHinokiTex.colorSpace = THREE.SRGBColorSpace;
  wallHinokiTex.anisotropy = 8;

  const yilanViewTex = texLoader.load(SCENE_ASSETS.windowViewYilan);
  yilanViewTex.colorSpace = THREE.SRGBColorSpace;
  yilanViewTex.anisotropy = 8;

  // === 1. ARCHITECTURAL FLOOR PLAN BASE SLAB ===
  const suiteGroup = new THREE.Group();
  scene.add(suiteGroup);

  // Thick drafting plinth with crisp top-down rendered floor plan
  const slabSize = 6.2;
  const slabSideMat = new THREE.MeshStandardMaterial({ color: 0xd8d1c5, roughness: 0.85 });
  const slabTopMat = new THREE.MeshStandardMaterial({
    map: floorplanTex,
    roughness: 0.72,
    metalness: 0.04,
  });
  const slabMats = [slabSideMat, slabSideMat, slabTopMat, slabSideMat, slabSideMat, slabSideMat];
  const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(slabSize, 0.16, slabSize), slabMats);
  floorSlab.position.y = -0.08;
  floorSlab.receiveShadow = true;
  floorSlab.castShadow = true;
  suiteGroup.add(floorSlab);

  // Subtle brass frame around the architectural blueprint slab
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xb69358, roughness: 0.34, metalness: 0.75 });
  const frameEdgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(slabSize + 0.04, 0.17, slabSize + 0.04));
  const frameEdge = new THREE.LineSegments(
    frameEdgeGeo,
    new THREE.LineBasicMaterial({ color: 0xb8965c, transparent: true, opacity: 0.65 })
  );
  frameEdge.position.y = -0.08;
  suiteGroup.add(frameEdge);

  // === 2. EXTRUDING PHOTOREALISTIC 3D ARCHITECTURAL WALLS (ALIGNED TO FLOOR PLAN) ===
  const wallsGroup = new THREE.Group();
  suiteGroup.add(wallsGroup);

  const wallHeight = 2.05;
  const darkWallCapMat = new THREE.MeshStandardMaterial({ color: 0x35312c, roughness: 0.78 });
  const exteriorWallMat = new THREE.MeshStandardMaterial({ color: 0xe4ddd2, roughness: 0.88 });
  const hinokiWallMat = new THREE.MeshStandardMaterial({
    map: wallHinokiTex,
    roughness: 0.62,
    metalness: 0.04,
  });

  // Helper to create a realistic architectural wall with dark cutaway top cap & interior elevation texture
  function buildWall(width, depth, x, z, rotY = 0, interiorFace = 'front') {
    const g = new THREE.Group();
    const mats = [
      exteriorWallMat,
      exteriorWallMat,
      darkWallCapMat, // Crisp architectural cutaway top edge matching floor plan!
      exteriorWallMat,
      interiorFace === 'front' ? hinokiWallMat : exteriorWallMat,
      interiorFace === 'back' ? hinokiWallMat : exteriorWallMat,
    ];
    const m = new THREE.Mesh(new THREE.BoxGeometry(width, wallHeight, depth), mats);
    m.position.y = wallHeight / 2;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    wallsGroup.add(g);
    return g;
  }

  // Exact alignment with suite_floorplan.webp walls (normalized to slabSize = 6.2 -> -3.1..+3.1):
  // Rear exterior wall (top of floor plan, -Z)
  buildWall(4.36, 0.14, 0.25, -2.06, 0, 'front');
  // Right exterior wall (+X, facing inward toward bedroom & tatami salon)
  buildWall(4.12, 0.14, 2.38, -0.06, -Math.PI / 2, 'front');
  // Left rear bath/shower enclosure wall (-X)
  buildWall(2.85, 0.14, -2.42, 0.36, Math.PI / 2, 'front');
  // Interior partition between rear bedroom corridor and tatami tea salon (subtle wooden screen)
  const shojiMat = new THREE.MeshStandardMaterial({
    color: 0xfdf5e6,
    emissive: 0xffc978,
    emissiveIntensity: 0.22,
    roughness: 0.85,
  });
  const divider = new THREE.Mesh(new THREE.BoxGeometry(2.35, wallHeight * 0.92, 0.08), [
    darkWallCapMat, darkWallCapMat, darkWallCapMat, darkWallCapMat, shojiMat, shojiMat,
  ]);
  divider.position.set(1.18, (wallHeight * 0.92) / 2, -0.35);
  divider.castShadow = true;
  wallsGroup.add(divider);

  // Subtle warm architectural cove light strips along top interior edge
  const coveMat = new THREE.MeshBasicMaterial({ color: 0xffe2ad });
  const coveRear = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.035, 0.04), coveMat);
  coveRear.position.set(0.25, wallHeight - 0.12, -1.97);
  const coveRight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 3.85), coveMat);
  coveRight.position.set(2.29, wallHeight - 0.12, -0.06);
  wallsGroup.add(coveRear, coveRight);

  // === 3. FLOOR-TO-CEILING PANORAMIC GLASS SLIDING DOORS & BALCONY RAILING (+Z) ===
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f4f5,
    transparent: true,
    opacity: 0.2,
    roughness: 0.06,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const mullionMat = new THREE.MeshStandardMaterial({ color: 0x3b352f, roughness: 0.4, metalness: 0.6 });

  // Sliding glass wall separating tatami/onsen from front timber balcony (+Z = 1.62)
  const glassFacade = new THREE.Mesh(new THREE.PlaneGeometry(4.2, wallHeight * 0.94), glassMat);
  glassFacade.position.set(0.25, (wallHeight * 0.94) / 2, 1.62);
  wallsGroup.add(glassFacade);

  // Top beam & vertical bronze mullions
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.08, 0.1), mullionMat);
  topBeam.position.set(0.25, wallHeight * 0.96, 1.62);
  wallsGroup.add(topBeam);

  [-1.85, -0.42, 0.85, 2.34].forEach((mx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, wallHeight * 0.96, 0.07), mullionMat);
    post.position.set(mx, (wallHeight * 0.96) / 2, 1.62);
    post.castShadow = true;
    wallsGroup.add(post);
  });

  // Balcony glass balustrade along the front edge (+Z = 2.42) looking out at Yilan mountains
  const balGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 0.62), glassMat);
  balGlass.position.set(0.25, 0.34, 2.42);
  const balRail = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.045, 0.06), brassMat);
  balRail.position.set(0.25, 0.66, 2.42);
  wallsGroup.add(balGlass, balRail);

  // === 4. ANIMATED STEAMING THERMAL ONSEN WATER OVER THE STONE BATH ON FLOOR PLAN ===
  // Bath sits in bottom-left of floor plan: x ~ -1.35, z ~ 0.85
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uNight: { value: 0 },
      uOpacity: { value: 0.78 },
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
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float w1 = sin(vUv.x * 18.0 + uTime * 1.7) * cos(vUv.y * 16.0 - uTime * 1.3);
        float w2 = sin((vUv.x - vUv.y) * 24.0 + uTime * 2.1);
        float caustic = smoothstep(0.3, 0.95, 0.5 + 0.35 * w1 + 0.2 * w2);
        vec3 colDay = vec3(0.42, 0.72, 0.70);
        vec3 colNight = vec3(0.25, 0.68, 0.66);
        vec3 col = mix(colDay, colNight, uNight) + vec3(0.25, 0.30, 0.26) * caustic;
        float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x) *
                         smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
        gl_FragColor = vec4(col, edgeFade * uOpacity);
      }
    `,
  });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.32), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(-1.32, 0.03, 0.86);
  suiteGroup.add(waterMesh);

  // Rising thermal steam wisps
  const steamCount = 26;
  const steamPos = new Float32Array(steamCount * 3);
  const steamSeeds = new Float32Array(steamCount);
  for (let i = 0; i < steamCount; i++) {
    steamPos[i * 3] = -1.32 + (Math.random() - 0.5) * 0.9;
    steamPos[i * 3 + 1] = 0.08 + Math.random() * 1.3;
    steamPos[i * 3 + 2] = 0.86 + (Math.random() - 0.5) * 1.0;
    steamSeeds[i] = Math.random() * Math.PI * 2;
  }
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  const steamTex = createSteamTexture();
  const steamMat = new THREE.PointsMaterial({
    map: steamTex,
    size: 0.52,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  suiteGroup.add(steamPoints);

  // === 5. SWEEPING CURVED PANORAMIC EXTERIOR WINDOW SCENERY (窗外蘭陽山海景色) ===
  // Curved cylindrical horizon backdrop wrapping around the balcony (+Z & -X/+X)
  const panoRadius = 11.5;
  const panoHeight = 7.4;
  const panoGeo = new THREE.CylinderGeometry(
    panoRadius,
    panoRadius,
    panoHeight,
    72,
    1,
    true,
    Math.PI * 0.56,
    Math.PI * 0.92
  );
  const panoMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMap: { value: yilanViewTex },
      uTime: { value: 0 },
      uUnfold: { value: 0 },
      uTint: { value: new THREE.Color(0xffffff) },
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
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uUnfold;
      uniform vec3 uTint;
      uniform float uNight;
      varying vec2 vUv;

      void main() {
        // Flip horizontal so landscape reads naturally from inside looking out
        vec2 uv = vec2(1.0 - vUv.x, vUv.y);
        vec3 tex = texture2D(uMap, uv).rgb;
        vec3 col = tex * uTint;

        // Starry night & warm distant Lanyang town lights in Night mode
        if (uNight > 0.05) {
          float lum = dot(tex, vec3(0.299, 0.587, 0.114));
          vec3 nightSky = vec3(0.06, 0.10, 0.20) * (0.4 + 0.8 * lum);
          // Warm amber valley lights along middle plain band
          float plainBand = smoothstep(0.28, 0.45, uv.y) * smoothstep(0.68, 0.48, uv.y);
          float sparkle = smoothstep(0.62, 0.92, sin(uv.x * 180.0) * cos(uv.y * 120.0));
          nightSky += vec3(1.0, 0.76, 0.42) * plainBand * sparkle * 0.45;
          col = mix(col, nightSky, uNight * 0.82);
        }

        // Soft drifting valley mist band
        float mist = 0.06 * sin(uv.x * 14.0 + uTime * 0.18) * smoothstep(0.2, 0.55, uv.y) * smoothstep(0.85, 0.45, uv.y);
        col += vec3(mist) * (1.0 - uNight * 0.7);

        // Soft fade on left, right, top, bottom edges so panorama blends effortlessly into studio atmosphere
        float fadeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
        float fadeY = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
        float alpha = fadeX * fadeY * smoothstep(0.15, 0.85, uUnfold) * 0.96;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const panoBackdrop = new THREE.Mesh(panoGeo, panoMat);
  panoBackdrop.position.set(0.2, 1.85, 0.8);
  // Rotate so the curved panorama faces directly across the front balcony (+Z)
  panoBackdrop.rotation.y = Math.PI;
  scene.add(panoBackdrop);

  // === 6. INTERACTIVE 3D ROOM HOTSPOTS ===
  const HOTSPOTS = [
    {
      id: 'onsen',
      pos: new THREE.Vector3(-1.32, 0.55, 0.86),
      cam: { theta: 0.62, phi: 1.05, radius: 7.8 },
      look: new THREE.Vector3(-0.7, 0.55, 0.65),
      unfold: 1,
      zh: { tag: '01 景觀湯池', title: '火山岩美人湯與山景露台', desc: '從平面圖原寸展開的降板原石溫泉池，引進礁溪 42°C 碳酸氫鈉泉，泡湯同時直望窗外雲霧山谷。' },
      en: { tag: '01 ONSEN BATH', title: 'Volcanic Stone Thermal Bath', desc: 'Sunken natural stone soaking bath rising from the blueprint, overlooking misty Yilan valleys.' },
    },
    {
      id: 'tatami',
      pos: new THREE.Vector3(0.95, 0.65, 0.68),
      cam: { theta: 0.15, phi: 1.08, radius: 8.1 },
      look: new THREE.Vector3(0.75, 0.6, 0.35),
      unfold: 1,
      zh: { tag: '02 和室茶席', title: '檜木格柵與手織榻榻米', desc: '自然台灣檜木立面牆與柔和間接光帶，圍塑出可品茗賞景的靜謐和洋起居空間。' },
      en: { tag: '02 TATAMI SALON', title: 'Hinoki Louvers & Tea Salon', desc: 'Hand-woven tatami tea room framed by warm Taiwanese cypress louvers and glowing shoji screens.' },
    },
    {
      id: 'window',
      pos: new THREE.Vector3(0.35, 1.05, 2.38),
      cam: { theta: 0.04, phi: 1.32, radius: 6.4 },
      look: new THREE.Vector3(0.25, 0.95, 3.8),
      unfold: 1,
      zh: { tag: '03 窗外山海', title: '蘭陽平原與龜山島全景視野', desc: '推開全景落地玻璃門步上木質露台，將蘭陽平原、層疊山嵐與太平洋龜山島一次收進眼底。' },
      en: { tag: '03 WINDOW VISTA', title: 'Lanyang Plain & Pacific Horizon', desc: 'Step onto the timber balcony framing sweeping views of misty mountains and Guishan Island.' },
    },
  ];

  const labelLayer = document.createElement('div');
  labelLayer.className = 'scene-3d-labels';
  container.appendChild(labelLayer);

  let currentLang = 'zh';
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
    const found = HOTSPOTS.find((s) => s.id === id) || HOTSPOTS[0];
    manualUnfoldLock = false;
    targetUnfold = found.unfold;
    targetSpherical.theta = found.cam.theta;
    targetSpherical.phi = found.cam.phi;
    targetSpherical.radius = found.cam.radius;
    targetLookAt.copy(found.look);
    spotEls.forEach(({ sp, el }) => el.classList.toggle('is-active', sp.id === id));
    onStateChange?.({ type: 'dioramaSpot', spot: found });
  }

  // Lighting modes: Day / Dusk / Night
  const LIGHT_MODES = {
    day: {
      bg: new THREE.Color(0xeae6de),
      sunColor: new THREE.Color(0xfff5e4),
      sunInt: 1.9,
      sunPos: new THREE.Vector3(6, 10, 7),
      hemiInt: 1.12,
      interiorInt: 0.75,
      onsenInt: 0.4,
      shojiInt: 0.2,
      panoTint: new THREE.Color(0xffffff),
      nightFactor: 0.0,
    },
    dusk: {
      bg: new THREE.Color(0xd9c2ad),
      sunColor: new THREE.Color(0xffa45e),
      sunInt: 1.45,
      sunPos: new THREE.Vector3(-7, 4.5, 6),
      hemiInt: 0.78,
      interiorInt: 1.75,
      onsenInt: 1.15,
      shojiInt: 0.65,
      panoTint: new THREE.Color(0xffcca0),
      nightFactor: 0.35,
    },
    night: {
      bg: new THREE.Color(0x111724),
      sunColor: new THREE.Color(0x6d8ec9),
      sunInt: 0.45,
      sunPos: new THREE.Vector3(-4, 9, -5),
      hemiInt: 0.32,
      interiorInt: 3.1,
      onsenInt: 2.1,
      shojiInt: 1.25,
      panoTint: new THREE.Color(0x7d95ba),
      nightFactor: 1.0,
    },
  };
  let targetMode = LIGHT_MODES.day;

  // Interactive Orbit + Zoom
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
    targetSpherical.theta -= dx * 0.0062;
    targetSpherical.phi = Math.max(0.06, Math.min(1.42, targetSpherical.phi - dy * 0.0052));
    // Dynamically link camera pitch to 2D Floor Plan <-> 3D Room unfold if not locked
    if (!manualUnfoldLock) {
      targetUnfold = THREE.MathUtils.clamp((targetSpherical.phi - 0.14) / 0.52, 0, 1);
      onStateChange?.({ type: 'dioramaUnfold', value: targetUnfold });
    }
  };
  const onPointerUp = () => { isDragging = false; };
  const onWheel = (e) => {
    targetSpherical.radius = Math.max(5.5, Math.min(13.5, targetSpherical.radius + e.deltaY * 0.004));
  };

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  container.addEventListener('wheel', onWheel, { passive: true });

  const projVec = new THREE.Vector3();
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
      } else if (action === 'selectSpot') {
        selectSpot(value);
      } else if (action === 'setViewMode') {
        manualUnfoldLock = false;
        if (value === 'plan') {
          // Flat 2D Architectural Floor Plan overhead view
          targetUnfold = 0.0;
          targetSpherical.theta = 0.0;
          targetSpherical.phi = 0.07;
          targetSpherical.radius = 10.6;
          targetLookAt.set(0.55, 0.0, 0.0);
        } else {
          // Unfolded 3D Room + Panoramic Window View
          targetUnfold = 1.0;
          targetSpherical.theta = 0.42;
          targetSpherical.phi = 1.06;
          targetSpherical.radius = 9.8;
          targetLookAt.set(0.55, 0.55, 0.15);
        }
        onStateChange?.({ type: 'dioramaUnfold', value: targetUnfold });
      } else if (action === 'setUnfoldSlider') {
        manualUnfoldLock = true;
        targetUnfold = Number(value);
        targetSpherical.phi = THREE.MathUtils.lerp(0.08, 1.12, targetUnfold);
        targetSpherical.theta = THREE.MathUtils.lerp(0.0, 0.42, targetUnfold);
      } else if (action === 'resetDiorama') {
        manualUnfoldLock = false;
        targetUnfold = 1.0;
        targetSpherical.theta = 0.42;
        targetSpherical.phi = 1.06;
        targetSpherical.radius = 9.8;
        targetLookAt.set(0.55, 0.55, 0.15);
        onStateChange?.({ type: 'dioramaUnfold', value: targetUnfold });
      }
    },
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    update(dt, elapsed, motionScale) {
      waterMat.uniforms.uTime.value = elapsed * (0.2 + 0.8 * motionScale);
      panoMat.uniforms.uTime.value = elapsed * (0.2 + 0.8 * motionScale);

      // Smoothly interpolate floor-plan-to-3D extrusion
      currentUnfold += (targetUnfold - currentUnfold) * Math.min(1, dt * 4.5);
      const u = Math.max(0.001, currentUnfold);
      wallsGroup.scale.y = u;
      wallsGroup.visible = currentUnfold > 0.01;
      panoMat.uniforms.uUnfold.value = currentUnfold;
      panoBackdrop.visible = currentUnfold > 0.08;
      steamMat.opacity = 0.38 * currentUnfold;

      // Gentle breathing orbit when in 3D view & not dragging
      if (!isDragging && currentUnfold > 0.4) {
        targetSpherical.theta += Math.sin(elapsed * 0.25) * dt * 0.03 * motionScale;
      }

      const lf = Math.min(1, dt * 4.0);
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

      // Lighting transitions
      const lt = Math.min(1, dt * 3.0);
      bgColor.lerp(targetMode.bg, lt);
      scene.fog.color.copy(bgColor);
      sunLight.color.lerp(targetMode.sunColor, lt);
      sunLight.intensity += (targetMode.sunInt - sunLight.intensity) * lt;
      sunLight.position.lerp(targetMode.sunPos, lt);
      hemiLight.intensity += (targetMode.hemiInt - hemiLight.intensity) * lt;
      interiorWarmLight.intensity += (targetMode.interiorInt - interiorWarmLight.intensity) * lt;
      onsenGlowLight.intensity += (targetMode.onsenInt - onsenGlowLight.intensity) * lt;
      shojiMat.emissiveIntensity += (targetMode.shojiInt - shojiMat.emissiveIntensity) * lt;
      panoMat.uniforms.uTint.value.lerp(targetMode.panoTint, lt);
      panoMat.uniforms.uNight.value += (targetMode.nightFactor - panoMat.uniforms.uNight.value) * lt;
      waterMat.uniforms.uNight.value = panoMat.uniforms.uNight.value;

      // Steam drift
      const spAttr = steamGeo.attributes.position;
      for (let i = 0; i < steamCount; i++) {
        let y = spAttr.getY(i) + dt * 0.22 * motionScale;
        if (y > 1.45) y = 0.08;
        spAttr.setY(i, y);
        spAttr.setX(i, spAttr.getX(i) + Math.sin(elapsed * 1.1 + steamSeeds[i]) * 0.0012 * motionScale);
      }
      spAttr.needsUpdate = true;

      // Project 3D room hotspot pins
      const w = container.clientWidth;
      const h = container.clientHeight;
      spotEls.forEach(({ sp, el }) => {
        projVec.set(sp.pos.x, sp.pos.y * currentUnfold + 0.08, sp.pos.z).project(camera);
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
      labelLayer.remove();
      floorplanTex.dispose();
      wallHinokiTex.dispose();
      yilanViewTex.dispose();
      steamTex.dispose();
      panoGeo.dispose();
      panoMat.dispose();
      waterMat.dispose();
      steamGeo.dispose();
      steamMat.dispose();
    },
  };
}
