import * as THREE from 'three';
import { SCENE_ASSETS } from '../data/hotels.js';

const SUITE_PHOTOS = [
  {
    id: 'onsen',
    hotelId: 'chiaohsi',
    colorSrc: SCENE_ASSETS.suiteOnsen,
    depthSrc: SCENE_ASSETS.depthOnsen,
    steam: true,
    zh: {
      name: '礁溪溫泉套房',
      enName: 'ONSEN SUITE • JIAOXI',
      tag: 'PHOTO 01 • 單張實景照片 3D 空間重建',
      body: '由單張礁溪老爺套房實景照片即時透過深度圖反投影至 3D 空間。移動滑鼠或拖曳環視、滾輪步入，感受原石湯池、榻榻米與窗外蘭陽山嵐的真實立體景深。',
    },
    en: {
      name: 'Jiaoxi Onsen Suite',
      enName: 'ONSEN SUITE • JIAOXI',
      tag: 'PHOTO 01 • SINGLE-IMAGE 3D RECONSTRUCTION',
      body: 'Reconstructed in real time from a single suite photograph using perspective ray-projected 3D depth. Drag to orbit or scroll to step inside.',
    },
  },
  {
    id: 'gallery',
    hotelId: 'taichung',
    colorSrc: SCENE_ASSETS.suiteGallery,
    depthSrc: SCENE_ASSETS.depthGallery,
    steam: false,
    zh: {
      name: '台中藝廊套房',
      enName: 'GALLERY PENTHOUSE • TAICHUNG',
      tag: 'PHOTO 02 • 單張實景照片 3D 空間重建',
      body: '將台中大毅老爺行旅星光套房轉化為可探索的立體空間：前景設計師扶手椅、中景雕塑藝廊與遠景斜角天窗夜色自然呈現真實 3D 透視視差。',
    },
    en: {
      name: 'Taichung Gallery Suite',
      enName: 'GALLERY PENTHOUSE • TAICHUNG',
      tag: 'PHOTO 02 • SINGLE-IMAGE 3D RECONSTRUCTION',
      body: 'Step into The Place Taichung penthouse: foreground oak armchair, mid-ground sculptural pedestals, and twilight skylight skyline separate in true 3D.',
    },
  },
  {
    id: 'palau',
    hotelId: 'palau',
    colorSrc: SCENE_ASSETS.suitePalau,
    depthSrc: SCENE_ASSETS.depthPalau,
    steam: false,
    zh: {
      name: '帛琉海景別墅',
      enName: 'LAGOON VILLA • PALAU',
      tag: 'PHOTO 03 • 單張實景照片 3D 空間重建',
      body: '單張帛琉老爺海濱別墅實景照片化為沉浸 3D 空間：藤編躺椅與紗幔四柱床浮現於前景，三面落地玻璃之外的翡翠潟湖與洛克群島隨視角流動。',
    },
    en: {
      name: 'Palau Lagoon Villa',
      enName: 'LAGOON VILLA • PALAU',
      tag: 'PHOTO 03 • SINGLE-IMAGE 3D RECONSTRUCTION',
      body: 'A single Palau villa photograph transformed into navigable 3D depth—canopy bed and rattan lounge floating in front of turquoise Rock Islands.',
    },
  },
];

function createMoteTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 240, 205, 0.85)');
  g.addColorStop(0.5, 'rgba(235, 205, 145, 0.25)');
  g.addColorStop(1, 'rgba(235, 205, 145, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createScene05Papercut({ container, onStateChange }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e14);

  const fov = 44;
  const camera = new THREE.PerspectiveCamera(fov, container.clientWidth / container.clientHeight, 0.1, 40);
  camera.position.set(0, 0, 0.15);

  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');

  const loadedPairs = SUITE_PHOTOS.map((item) => {
    const colorTex = texLoader.load(item.colorSrc);
    colorTex.colorSpace = THREE.SRGBColorSpace;
    colorTex.minFilter = THREE.LinearFilter;
    colorTex.magFilter = THREE.LinearFilter;

    const depthTex = texLoader.load(item.depthSrc);
    depthTex.minFilter = THREE.LinearFilter;
    depthTex.magFilter = THREE.LinearFilter;

    return { colorTex, depthTex, item };
  });

  // High-density 220 x 124 mesh projected along exact perspective viewing rays via Depth Map!
  const segX = 220;
  const segY = 124;
  const planeGeo = new THREE.PlaneGeometry(2, 2, segX, segY);

  const uniforms = {
    uColorMap: { value: loadedPairs[0].colorTex },
    uDepthMap: { value: loadedPairs[0].depthTex },
    uDepthStrength: { value: 1.0 }, // 1.0 = full 3D reconstructed room, 0.0 = flat 2D photo comparison
    uWireOverlay: { value: 0.0 },   // 0.0 = pure photo 3D, 1.0 = glowing golden 3D depth grid overlay
    uAspect: { value: 16 / 9 },
    uTanHalfFov: { value: Math.tan(THREE.MathUtils.degToRad(fov * 0.5)) * 1.12 },
    uTime: { value: 0 },
  };

  const roomMat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform sampler2D uDepthMap;
      uniform float uDepthStrength;
      uniform float uAspect;
      uniform float uTanHalfFov;
      varying vec2 vUv;
      varying float vDepthVal;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        // Depth map: 1.0 = nearest foreground, 0.0 = farthest exterior horizon
        float dVal = texture2D(uDepthMap, uv).r;
        vDepthVal = dVal;

        // Perspective ray-projection: unproject every pixel (u,v) into true 3D room coordinates!
        // Near foreground sits at z = -1.9m, mid walls at -4.5m, distant window horizon at -9.8m.
        float dist3D = mix(9.6, 1.95, dVal);
        float distFlat = 3.85;
        float dist = mix(distFlat, dist3D, uDepthStrength);

        vec2 ndc = uv * 2.0 - 1.0;
        vec3 ray = vec3(ndc.x * uTanHalfFov * uAspect, ndc.y * uTanHalfFov, -1.0);
        vec3 pos3D = ray * dist;

        vWorldPos = pos3D;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos3D, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uColorMap;
      uniform float uWireOverlay;
      uniform float uTime;
      varying vec2 vUv;
      varying float vDepthVal;
      varying vec3 vWorldPos;

      void main() {
        vec3 col = texture2D(uColorMap, vUv).rgb;

        // Optional glowing architectural 3D depth-reconstruction grid & contour lines
        if (uWireOverlay > 0.01) {
          vec2 gridUv = vUv * vec2(44.0, 26.0);
          vec2 g = abs(fract(gridUv - 0.5) - 0.5) / fwidth(gridUv);
          float line = 1.0 - min(min(g.x, g.y), 1.0);

          // Animated depth contour scan wave sweeping from foreground to window
          float depthContour = smoothstep(0.06, 0.0, abs(fract(vDepthVal * 10.0 - uTime * 0.25) - 0.5));
          vec3 goldGrid = vec3(0.92, 0.78, 0.48);
          vec3 depthTint = mix(vec3(0.18, 0.45, 0.58), vec3(0.95, 0.78, 0.45), vDepthVal);

          vec3 wireCol = mix(col * 0.45, depthTint, 0.28);
          wireCol = mix(wireCol, goldGrid, clamp(line * 0.55 + depthContour * 0.45, 0.0, 0.9));
          col = mix(col, wireCol, uWireOverlay);
        }

        // Subtle warm edge vignette so framing feels cinematic when orbiting
        vec2 edge = smoothstep(0.0, 0.035, vUv) * smoothstep(1.0, 0.965, vUv);
        col *= (0.45 + 0.55 * edge.x * edge.y);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const roomMesh = new THREE.Mesh(planeGeo, roomMat);
  scene.add(roomMesh);

  // Floating 3D atmospheric light motes / thermal steam inside the reconstructed room volume
  const moteCount = 95;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeeds = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 4.4;
    motePos[i * 3 + 1] = (Math.random() - 0.5) * 2.4;
    motePos[i * 3 + 2] = -2.2 - Math.random() * 3.8;
    moteSeeds[i] = Math.random() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteTex = createMoteTexture();
  const moteMat = new THREE.PointsMaterial({
    map: moteTex,
    size: 0.14,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // Interactive 3D spatial camera controls:
  // Gentle pointer parallax + click-drag orbit + scroll dolly into the room!
  let activeIdx = 0;
  let targetDepthStrength = 1.0;
  let targetWireOverlay = 0.0;

  let pointerX = 0;
  let pointerY = 0;
  let dragYaw = 0;
  let dragPitch = 0;
  let targetDollyZ = 0.0; // -1.15 (stepped inside room) to +0.35 (stepped back)
  let currentDollyZ = 0.0;

  const camPosCurr = new THREE.Vector3(0, 0, 0);
  const lookTargetCurr = new THREE.Vector3(0, 0, -4.6);

  let isDragging = false;
  let prevX = 0, prevY = 0;

  const onPointerDown = (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    dragYaw = THREE.MathUtils.clamp(dragYaw - dx * 0.0028, -0.58, 0.58);
    dragPitch = THREE.MathUtils.clamp(dragPitch + dy * 0.0022, -0.28, 0.28);
  };
  const onPointerUp = () => { isDragging = false; };
  const onWheel = (e) => {
    targetDollyZ = THREE.MathUtils.clamp(targetDollyZ + e.deltaY * 0.0012, -1.1, 0.28);
  };

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  container.addEventListener('wheel', onWheel, { passive: true });

  function selectSuite(idx) {
    activeIdx = Math.max(0, Math.min(SUITE_PHOTOS.length - 1, idx));
    const pair = loadedPairs[activeIdx];
    uniforms.uColorMap.value = pair.colorTex;
    uniforms.uDepthMap.value = pair.depthTex;
    // Gently recenter view for the new room
    dragYaw = 0;
    dragPitch = 0;
    targetDollyZ = -0.18;
    onStateChange?.({ type: 'papercutChapter', chapter: activeIdx, suite: pair.item });
  }

  // Emit initial suite metadata
  onStateChange?.({ type: 'papercutChapter', chapter: 0, suite: SUITE_PHOTOS[0] });

  return {
    scene,
    camera,
    setLang() {},
    setSubState(action, value) {
      if (action === 'setChapter') {
        selectSuite(Number(value));
      } else if (action === 'setRoom3DMode') {
        if (value === '3d') {
          targetDepthStrength = 1.0;
          targetWireOverlay = 0.0;
        } else if (value === 'mesh') {
          targetDepthStrength = 1.0;
          targetWireOverlay = 1.0;
        } else if (value === 'flat') {
          targetDepthStrength = 0.0;
          targetWireOverlay = 0.0;
          dragYaw = 0;
          dragPitch = 0;
          targetDollyZ = 0.0;
        }
      }
    },
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Keep the reconstructed room nicely framed across ultra-wide and standard viewports
      const viewAspect = w / h;
      uniforms.uAspect.value = Math.max(16 / 9, viewAspect * 1.02);
    },
    update(dt, elapsed, motionScale) {
      uniforms.uTime.value = elapsed;
      const lf = Math.min(1, dt * 4.5);
      uniforms.uDepthStrength.value += (targetDepthStrength - uniforms.uDepthStrength.value) * lf;
      uniforms.uWireOverlay.value += (targetWireOverlay - uniforms.uWireOverlay.value) * lf;
      currentDollyZ += (targetDollyZ - currentDollyZ) * lf;

      const depthActive = uniforms.uDepthStrength.value;
      // Graceful subtle figure-8 spatial sway so even without moving the mouse, 3D depth is immediately palpable!
      const autoX = Math.sin(elapsed * 0.55) * 0.24 * motionScale * depthActive;
      const autoY = Math.cos(elapsed * 0.38) * 0.09 * motionScale * depthActive;

      const targetCamX = (pointerX * 0.34 + dragYaw * 1.15 + autoX) * depthActive;
      const targetCamY = (-pointerY * 0.18 + dragPitch * 0.85 + autoY) * depthActive;
      const targetCamZ = currentDollyZ * depthActive;

      camPosCurr.x += (targetCamX - camPosCurr.x) * lf;
      camPosCurr.y += (targetCamY - camPosCurr.y) * lf;
      camPosCurr.z += (targetCamZ - camPosCurr.z) * lf;

      camera.position.copy(camPosCurr);

      // Look slightly into the focal center of the reconstructed room (-4.6m deep)
      const lookX = camPosCurr.x * 0.18;
      const lookY = camPosCurr.y * 0.18;
      lookTargetCurr.set(lookX, lookY, -4.6);
      camera.lookAt(lookTargetCurr);

      // Animate floating room light motes
      moteMat.opacity = 0.4 * depthActive;
      const mp = moteGeo.attributes.position;
      for (let i = 0; i < moteCount; i++) {
        let y = mp.getY(i) + dt * 0.08 * motionScale;
        if (y > 1.35) y = -1.25;
        mp.setY(i, y);
        mp.setX(i, mp.getX(i) + Math.sin(elapsed * 0.6 + moteSeeds[i]) * 0.0009 * motionScale);
      }
      mp.needsUpdate = true;
    },
    dispose() {
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('wheel', onWheel);
      loadedPairs.forEach(({ colorTex, depthTex }) => {
        colorTex.dispose();
        depthTex.dispose();
      });
      planeGeo.dispose();
      roomMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      moteTex.dispose();
    },
  };
}
