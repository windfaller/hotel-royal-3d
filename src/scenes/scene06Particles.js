import * as THREE from 'three';

const TIME_MODES = {
  dawn: {
    bg: new THREE.Color(0x281c2b),
    primary: new THREE.Color(0xffd5a5),
    secondary: new THREE.Color(0xd9928c),
    accent: new THREE.Color(0xffaa6b),
    hotelId: 'chiaohsi',
  },
  noon: {
    bg: new THREE.Color(0x0d2838),
    primary: new THREE.Color(0xe6fff9),
    secondary: new THREE.Color(0x5ec7c4),
    accent: new THREE.Color(0xffe194),
    hotelId: 'beitou',
  },
  dusk: {
    bg: new THREE.Color(0x161226),
    primary: new THREE.Color(0xf4c474),
    secondary: new THREE.Color(0x8899c4),
    accent: new THREE.Color(0xff9654),
    hotelId: 'chihpin',
  },
  starlight: {
    bg: new THREE.Color(0x050812),
    primary: new THREE.Color(0xf0e4c4),
    secondary: new THREE.Color(0x5c8ad6),
    accent: new THREE.Color(0xffe08a),
    hotelId: 'palau',
  },
};

export function createScene06Particles({ container, hotels, onSelectHotel }) {
  const scene = new THREE.Scene();
  const bgColor = TIME_MODES.dusk.bg.clone();
  scene.background = bgColor;

  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 80);
  const targetSpherical = { theta: 0.12, phi: 1.32, radius: 9.2 };
  const currentSpherical = { ...targetSpherical };

  // Build 28,000-particle poetic sanctuary sculpture:
  // 1) Misty mountain ridges, 2) Classical water pavilion, 3) Water reflections, 4) Rising thermal steam, 5) Stars
  const totalCount = 28000;
  const positions = new Float32Array(totalCount * 3);
  const roles = new Float32Array(totalCount); // 0=mountain, 1=pavilion, 2=water, 3=steam, 4=stars
  const seeds = new Float32Array(totalCount);
  const sizes = new Float32Array(totalCount);

  let cursor = 0;
  const pushPoint = (x, y, z, role, size) => {
    if (cursor >= totalCount) return;
    positions[cursor * 3] = x;
    positions[cursor * 3 + 1] = y;
    positions[cursor * 3 + 2] = z;
    roles[cursor] = role;
    seeds[cursor] = Math.random() * Math.PI * 2;
    sizes[cursor] = size;
    cursor++;
  };

  // 1. Mountain ridges (12,500 pts)
  for (let i = 0; i < 12500; i++) {
    const layer = i % 3;
    const x = (Math.random() - 0.5) * 14.5;
    const zBase = -2.2 - layer * 1.8 + (Math.random() - 0.5) * 1.3;
    const ridge1 = Math.sin(x * 0.55 + layer * 1.4) * 1.15 + Math.cos(x * 1.15 - layer) * 0.55;
    const peak = Math.exp(-((x - (layer === 0 ? 1.8 : -2.2)) ** 2) * 0.16) * (1.7 + layer * 0.35);
    const maxY = Math.max(0.1, 0.8 + ridge1 * 0.65 + peak);
    // Concentrate particles near ridgeline for luminous silhouette
    const t = Math.pow(Math.random(), 0.45);
    const y = -0.75 + t * maxY;
    const isCrest = t > 0.86 ? 1.45 : 0.85;
    pushPoint(x, y, zBase, 0, isCrest);
  }

  // 2. Tranquil Classical Pavilion with curving eaves (5,000 pts)
  const px0 = 1.45, py0 = -0.68, pz0 = -0.35;
  for (let i = 0; i < 5000; i++) {
    const r = Math.random();
    if (r < 0.46) {
      // Sweeping curved roof eaves
      const u = (Math.random() - 0.5) * 2.3;
      const v = (Math.random() - 0.5) * 1.45;
      const dist = Math.max(Math.abs(u) / 1.15, Math.abs(v) / 0.72);
      const lift = Math.pow(dist, 2.2) * 0.24;
      const roofY = 0.88 + (1 - dist) * 0.62 + lift;
      pushPoint(px0 + u, py0 + roofY, pz0 + v, 1, 1.35);
    } else if (r < 0.72) {
      // Upper second tier roof
      const u = (Math.random() - 0.5) * 1.35;
      const v = (Math.random() - 0.5) * 0.9;
      const dist = Math.max(Math.abs(u) / 0.68, Math.abs(v) / 0.45);
      const roofY = 1.42 + (1 - dist) * 0.42 + Math.pow(dist, 2.0) * 0.14;
      pushPoint(px0 + u, py0 + roofY, pz0 + v, 1, 1.3);
    } else if (r < 0.88) {
      // Four luminous wooden columns
      const ci = i % 4;
      const cx = ci < 2 ? -0.72 : 0.72;
      const cz = ci % 2 === 0 ? -0.45 : 0.45;
      pushPoint(
        px0 + cx + (Math.random() - 0.5) * 0.08,
        py0 + Math.random() * 0.92,
        pz0 + cz + (Math.random() - 0.5) * 0.08,
        1,
        1.2
      );
    } else {
      // Pavilion stone platform & warm central lantern
      const u = (Math.random() - 0.5) * 2.1;
      const v = (Math.random() - 0.5) * 1.3;
      pushPoint(px0 + u, py0 + Math.random() * 0.14, pz0 + v, 1, 1.15);
    }
  }

  // 3. Lake Surface & Shimmering Reflections (6,000 pts)
  for (let i = 0; i < 6000; i++) {
    const x = (Math.random() - 0.5) * 12.5;
    const z = -1.6 + Math.random() * 5.2;
    const ripple = Math.sin(Math.hypot(x - px0, z - pz0) * 3.8) * 0.03;
    pushPoint(x, -0.78 + ripple, z, 2, 0.9);
  }

  // 4. Rising Thermal Steam Ribbon (3,200 pts)
  for (let i = 0; i < 3200; i++) {
    const h = Math.random() * 3.5;
    const swirl = h * 1.45 + (i % 3) * 2.1;
    const spread = 0.25 + h * 0.28;
    const x = -0.85 + Math.cos(swirl) * spread * Math.random();
    const z = -0.5 + Math.sin(swirl) * spread * Math.random();
    pushPoint(x, -0.72 + h, z, 3, 1.15);
  }

  // 5. Starlight Sky Canopy (remaining pts)
  while (cursor < totalCount) {
    const x = (Math.random() - 0.5) * 22;
    const y = 1.6 + Math.random() * 5.8;
    const z = -4.0 - Math.random() * 9.0;
    pushPoint(x, y, z, 4, 0.8 + Math.random() * 0.9);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const primaryCol = TIME_MODES.dusk.primary.clone();
  const secondaryCol = TIME_MODES.dusk.secondary.clone();
  const accentCol = TIME_MODES.dusk.accent.clone();
  const pointerWorld = new THREE.Vector3(0, 0, 0);

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uPrimary: { value: primaryCol },
    uSecondary: { value: secondaryCol },
    uAccent: { value: accentCol },
    uPointer: { value: pointerWorld },
    uMotion: { value: 1.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aRole;
      attribute float aSeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec3 uPointer;
      uniform float uMotion;
      varying float vRole;
      varying float vAlpha;

      void main() {
        vec3 pos = position;
        float t = uTime * uMotion;

        if (aRole < 0.5) {
          // Mountain mist breathing
          pos.y += sin(pos.x * 0.7 + t * 0.6 + aSeed) * 0.05;
        } else if (aRole > 1.5 && aRole < 2.5) {
          // Water ripples
          pos.y += sin(pos.x * 1.8 - t * 1.4 + aSeed) * 0.035;
        } else if (aRole > 2.5 && aRole < 3.5) {
          // Rising geothermal steam
          float cycle = mod(pos.y + 0.72 + t * 0.42 + aSeed * 0.4, 3.6);
          pos.y = -0.72 + cycle;
          pos.x += sin(cycle * 2.2 + t * 0.9 + aSeed) * 0.26;
          pos.z += cos(cycle * 1.8 - t * 0.7 + aSeed) * 0.18;
        }

        // Gentle pointer wind displacement
        vec3 diff = pos - uPointer;
        float d = length(diff.xy);
        float force = smoothstep(2.2, 0.0, d) * 0.35;
        pos.xy += normalize(diff.xy + vec2(0.001)) * force;
        pos.z += force * 0.4;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = aSize * uPixelRatio * (26.0 / max(-mvPosition.z, 1.0));

        vRole = aRole;
        float twinkle = 0.65 + 0.35 * sin(t * 1.8 + aSeed * 5.0);
        vAlpha = (aRole > 2.5 && aRole < 3.5)
          ? (1.0 - smoothstep(1.2, 2.8, pos.y)) * 0.55
          : (aRole > 3.5 ? twinkle * 0.65 : 0.75 * twinkle);
      }
    `,
    fragmentShader: `
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform vec3 uAccent;
      varying float vRole;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 2.1);

        vec3 col = uSecondary;
        if (vRole > 0.5 && vRole < 1.5) {
          col = uAccent; // Pavilion warm gold
        } else if (vRole > 1.5 && vRole < 2.5) {
          col = mix(uSecondary, uPrimary, 0.45); // Water reflection
        } else if (vRole > 2.5 && vRole < 3.5) {
          col = mix(vec3(1.0), uPrimary, 0.4); // Steam glow
        } else if (vRole > 3.5) {
          col = uPrimary; // Stars
        } else {
          col = mix(uSecondary, uPrimary, 0.58); // Mountain ridgelines
        }

        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let targetMode = TIME_MODES.dusk;
  let isDragging = false;
  let prevX = 0, prevY = 0;

  const onPointerDown = (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    pointerWorld.set(nx * 5.2, ny * 2.8, 0);
    if (!isDragging) return;
    targetSpherical.theta -= (e.clientX - prevX) * 0.0045;
    targetSpherical.phi = Math.max(0.92, Math.min(1.52, targetSpherical.phi - (e.clientY - prevY) * 0.0035));
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onPointerUp = () => { isDragging = false; };

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  return {
    scene,
    camera,
    setLang() {},
    setSubState(action, value) {
      if (action === 'setTimeOfDay' && TIME_MODES[value]) {
        targetMode = TIME_MODES[value];
        const match = hotels.find((h) => h.id === targetMode.hotelId);
        if (match) onSelectHotel?.(match);
      }
    },
    resize(w, h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    },
    update(dt, elapsed, motionScale) {
      uniforms.uTime.value = elapsed;
      uniforms.uMotion.value = 0.15 + 0.85 * motionScale;

      const lt = Math.min(1, dt * 2.8);
      bgColor.lerp(targetMode.bg, lt);
      primaryCol.lerp(targetMode.primary, lt);
      secondaryCol.lerp(targetMode.secondary, lt);
      accentCol.lerp(targetMode.accent, lt);

      if (!isDragging) {
        targetSpherical.theta = 0.12 + Math.sin(elapsed * 0.14 * motionScale) * 0.24;
      }
      currentSpherical.theta += (targetSpherical.theta - currentSpherical.theta) * Math.min(1, dt * 3.5);
      currentSpherical.phi += (targetSpherical.phi - currentSpherical.phi) * Math.min(1, dt * 3.5);

      camera.position.set(
        currentSpherical.radius * Math.sin(currentSpherical.phi) * Math.sin(currentSpherical.theta),
        0.55 + currentSpherical.radius * Math.cos(currentSpherical.phi),
        currentSpherical.radius * Math.sin(currentSpherical.phi) * Math.cos(currentSpherical.theta)
      );
      camera.lookAt(0.2, 0.25, -0.8);
    },
    dispose() {
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      geo.dispose();
      mat.dispose();
    },
  };
}
