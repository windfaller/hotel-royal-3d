import * as THREE from 'three';

const MAX_RIPPLES = 10;

export function createScene02Ink({ container }) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const ripples = [];
  for (let i = 0; i < MAX_RIPPLES; i++) {
    ripples.push(new THREE.Vector4(-10, -10, -100, 0));
  }
  let rippleIdx = 0;
  let lastMoveTime = 0;
  let elapsedRef = 0;
  const pointerTarget = new THREE.Vector2(0.62, 0.42);
  const pointerCurr = new THREE.Vector2(0.62, 0.42);

  // Mood tint presets for the 4 sensory tabs: 旅居 / 湯泉 / 旬味 / 體驗
  const MOODS = [
    new THREE.Color(0x526b5c), // Celadon thermal
    new THREE.Color(0x4c626d), // Slate mist
    new THREE.Color(0x786246), // Warm tea amber
    new THREE.Color(0x5c6852), // Bamboo moss
  ];
  let targetMood = MOODS[0].clone();
  const currentMood = MOODS[0].clone();

  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) },
    uMouse: { value: pointerCurr },
    uRipples: { value: ripples },
    uInkTint: { value: currentMood },
  };

  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform vec4 uRipples[${MAX_RIPPLES}];
      uniform vec3 uInkTint;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

        // Warm rice-paper alabaster base with subtle fiber grain
        vec3 paper = vec3(0.961, 0.945, 0.910);
        float fiber = (noise(uv * vec2(260.0, 180.0)) - 0.5) * 0.022;
        paper += fiber;

        // Interactive water ripples calculation
        float rippleSum = 0.0;
        vec2 rippleOffset = vec2(0.0);
        for (int i = 0; i < ${MAX_RIPPLES}; i++) {
          vec4 rp = uRipples[i];
          float age = uTime - rp.z;
          if (age > 0.0 && age < 4.2) {
            vec2 rpPos = vec2((rp.x - 0.5) * aspect, rp.y - 0.5);
            vec2 diff = p - rpPos;
            float d = length(diff);
            float radius = age * 0.34;
            float wave = sin((d - radius) * 34.0) * exp(-abs(d - radius) * 9.5) * exp(-age * 0.85) * rp.w;
            rippleSum += wave;
            rippleOffset += normalize(diff + 0.0001) * wave * 0.015;
          }
        }

        vec2 warpedUv = uv + rippleOffset;
        vec2 parallax = (uMouse - 0.5) * 0.05;

        // Distant sumi-e ink mountain layer 1
        float m1 = 0.56 + 0.16 * fbm(vec2(warpedUv.x * 2.4 + parallax.x * 0.5 + uTime * 0.008, 1.3));
        float m1Mask = smoothstep(m1 + 0.06, m1 - 0.03, warpedUv.y);
        float m1Grad = smoothstep(0.28, m1, warpedUv.y);
        vec3 col = mix(paper, mix(paper, uInkTint * 1.18, 0.24), m1Mask * m1Grad);

        // Mid celadon ink ridge layer 2
        float m2 = 0.45 + 0.14 * fbm(vec2(warpedUv.x * 3.5 + 3.2 + parallax.x * 1.1 - uTime * 0.01, 4.7));
        float m2Mask = smoothstep(m2 + 0.035, m2 - 0.02, warpedUv.y);
        float m2Mist = smoothstep(0.18, m2, warpedUv.y);
        vec3 inkMid = mix(uInkTint, vec3(0.22, 0.25, 0.23), 0.35);
        col = mix(col, mix(paper, inkMid, 0.38), m2Mask * m2Mist);

        // Foreground atmospheric thermal water & mist flow
        float waterBand = smoothstep(0.52, 0.12, warpedUv.y);
        float flow = fbm(vec2(warpedUv.x * 4.0 + uTime * 0.045, warpedUv.y * 5.0 - uTime * 0.03));
        float mistWash = smoothstep(0.32, 0.72, flow) * waterBand;
        col = mix(col, vec3(0.89, 0.90, 0.87), mistWash * 0.55);

        // Kintsugi gold-leaf flowing stream lines
        float streamY = 0.28 + 0.075 * sin(warpedUv.x * 5.2 + uTime * 0.22) + 0.035 * fbm(vec2(warpedUv.x * 4.5, uTime * 0.06));
        float distStream = abs(warpedUv.y - streamY);
        float goldRibbon = smoothstep(0.014, 0.002, distStream) * (0.45 + 0.55 * smoothstep(0.3, 0.8, flow));
        float goldRibbon2 = smoothstep(0.009, 0.001, abs(warpedUv.y - (streamY - 0.035))) * 0.55;
        vec3 goldCol = vec3(0.79, 0.64, 0.36);
        col = mix(col, goldCol, clamp((goldRibbon + goldRibbon2) * 0.72, 0.0, 0.82));

        // Golden mineral flecks & ink speckles
        float sparkleNoise = noise(warpedUv * vec2(95.0, 65.0) + uTime * 0.04);
        float goldFlecks = smoothstep(0.955, 0.995, sparkleNoise) * smoothstep(0.15, 0.85, warpedUv.x);
        col = mix(col, vec3(0.84, 0.69, 0.38), goldFlecks * 0.7);

        // Interactive ripple golden highlights
        float rippleGlow = clamp(abs(rippleSum) * 1.8, 0.0, 0.85);
        col = mix(col, vec3(0.82, 0.67, 0.39), rippleGlow * 0.45);
        col += vec3(0.05, 0.04, 0.02) * rippleSum;

        // Gentle warm vignette around edges
        float vig = smoothstep(1.15, 0.32, length(p));
        col = mix(col * 0.93, col, vig);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const quad = new THREE.Mesh(geo, mat);
  scene.add(quad);

  function spawnRipple(nx, ny, strength = 0.85) {
    ripples[rippleIdx].set(nx, ny, elapsedRef, strength);
    rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
  }

  // Initial ambient ripple
  setTimeout(() => spawnRipple(0.64, 0.38, 1.0), 300);

  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = 1 - (e.clientY - rect.top) / rect.height;
    pointerTarget.set(nx, ny);
    if (elapsedRef - lastMoveTime > 0.16) {
      spawnRipple(nx, ny, 0.65);
      lastMoveTime = elapsedRef;
    }
  };
  const onPointerDown = (e) => {
    const rect = container.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = 1 - (e.clientY - rect.top) / rect.height;
    spawnRipple(nx, ny, 1.25);
  };

  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerdown', onPointerDown);

  return {
    scene,
    camera,
    setLang() {},
    setSubState(action, value) {
      if (action === 'setInkMood') {
        targetMood = (MOODS[value] || MOODS[0]).clone();
        spawnRipple(0.58, 0.42, 1.15);
      }
    },
    resize(w, h) {
      uniforms.uResolution.value.set(w, h);
    },
    update(dt, elapsed, motionScale) {
      elapsedRef += dt * (0.25 + 0.75 * motionScale);
      uniforms.uTime.value = elapsedRef;
      pointerCurr.lerp(pointerTarget, Math.min(1, dt * 4.0));
      currentMood.lerp(targetMood, Math.min(1, dt * 3.0));
      // Occasional calm ambient droplet
      if (motionScale > 0 && Math.random() < dt * 0.45) {
        spawnRipple(0.42 + Math.random() * 0.42, 0.25 + Math.random() * 0.35, 0.55);
      }
    },
    dispose() {
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      geo.dispose();
      mat.dispose();
    },
  };
}
