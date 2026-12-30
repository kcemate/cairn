import React, { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PointLight,
  Points,
  Raycaster,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  SPARK_FRAGMENT,
  SPARK_VERTEX,
  createClayTextures,
  createRadialGlowTexture,
  makeMatteClayMaterial,
  sculptClayGeometry
} from './clayUtils.js';

/* ==========================================================================
   Second-Order Domino Cascade & Concentric Emerald Ripple Blueprint
   ========================================================================== */

const DOMINO_SPECS = [
  { color: '#E88263', pipColor: '#FCEEE6', height: 1.06, topPips: 1, bottomPips: 0 }, // Warm Coral
  { color: '#F3B796', pipColor: '#FFF5EC', height: 1.1, topPips: 1, bottomPips: 1 }, // Warm Peach
  { color: '#F4C864', pipColor: '#FFF9E5', height: 1.14, topPips: 1, bottomPips: 1 }, // Butter Gold
  { color: '#F28C4B', pipColor: '#FFF0E2', height: 1.18, topPips: 1, bottomPips: 2 }, // Tangerine
  { color: '#F5B73B', pipColor: '#FFF8E0', height: 1.22, topPips: 2, bottomPips: 1 }, // Warm Amber
  { color: '#3FA87F', pipColor: '#E9FBF2', height: 1.3, topPips: 2, bottomPips: 2, isKeystone: true } // Emerald Keystone
];

const RING_SPECS = [
  { radius: 0.6, tube: 0.21, squash: 0.72, color: '#5AC49A', seed: 2.1 }, // 1st order inner ring
  { radius: 1.22, tube: 0.17, squash: 0.68, color: '#3FA87F', seed: 5.4 }, // 2nd order middle ring
  { radius: 1.84, tube: 0.145, squash: 0.64, color: '#2E8B67', seed: 8.7 } // 3rd order outer ring
];

/* ==========================================================================
   SecondOrderClayScene React Component
   ========================================================================== */

const SecondOrderClayScene = ({
  fallbackSrc = '../assets/sunlit-second-order-hero.jpg',
  alt = 'Floating warm coral, butter-gold, and emerald matte clay dominoes rippling above concentric emerald clay rings',
  interactive = true
}) => {
  const containerRef = useRef(null);
  const [fallbackMode, setFallbackMode] = useState(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  useEffect(() => {
    if (fallbackMode) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setFallbackMode(true);
      return undefined;
    }

    if (!renderer.getContext()) {
      renderer.dispose();
      setFallbackMode(true);
      return undefined;
    }

    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.className = 'rb-clay-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', alt);
    container.appendChild(canvas);

    const geometries = [];
    const materials = [];
    const textures = [];

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 16 / 9, 0.1, 45);
    const lookTarget = new Vector3(0, 0.02, 0);
    camera.position.set(0, 1.38, 7.85);
    camera.lookAt(lookTarget);

    // ---- Matching Warm Sunlit Studio Lighting Rig ----
    const hemiLight = new HemisphereLight(0xfffdf8, 0xe8cbb4, 1.38);
    scene.add(hemiLight);

    const keyLight = new DirectionalLight(0xfff8ec, 1.48);
    keyLight.position.set(-4.2, 6.8, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.5;
    keyLight.shadow.camera.far = 20;
    const d = 4.0;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.radius = 5;
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0xffe9cf, 0.56);
    rimLight.position.set(4.8, 3.0, -3.2);
    scene.add(rimLight);

    // Warm golden-emerald uplight radiating up from the concentric base rings
    const rippleLight = new PointLight(0xffe8a6, 1.35, 6.2, 1.45);
    rippleLight.position.set(0, -0.78, 0.15);
    scene.add(rippleLight);

    // ---- Procedural Matte Clay Maps ----
    const { bumpMap, roughnessMap } = createClayTextures(83917);
    textures.push(bumpMap, roughnessMap);

    // ---- Studio Floor Soft Shadow Receiver ----
    const floorGeo = new PlaneGeometry(16, 16);
    geometries.push(floorGeo);
    const floorMat = new ShadowMaterial({ color: 0x7a5c44, opacity: 0.14 });
    materials.push(floorMat);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.42;
    floor.receiveShadow = true;
    scene.add(floor);

    // Soft grounded radial contact shadow beneath the 3 concentric ripple rings
    const contactTex = createRadialGlowTexture([
      [0, 'rgba(64, 92, 76, 0.24)'],
      [0.52, 'rgba(78, 92, 78, 0.14)'],
      [0.82, 'rgba(92, 82, 68, 0.06)'],
      [1, 'rgba(92, 82, 68, 0)']
    ]);
    textures.push(contactTex);
    const contactGeo = new PlaneGeometry(5.2, 4.6);
    geometries.push(contactGeo);
    const contactMat = new MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false
    });
    materials.push(contactMat);
    const contactShadow = new Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0.04, -1.41, 0.02);
    scene.add(contactShadow);

    // ---- Base: 3 Concentric Rounded Matte-Clay Emerald Ripple Rings ----
    const baseGroup = new Group();
    baseGroup.position.set(0, -1.22, 0.05);
    scene.add(baseGroup);

    const rings = RING_SPECS.map((spec, idx) => {
      const geo = new TorusGeometry(spec.radius, spec.tube, 22, 56);
      geo.scale(1, 1, spec.squash);
      sculptClayGeometry(geo, 0.015, spec.seed);
      geometries.push(geo);

      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        emissive: '#34D399',
        emissiveIntensity: 0
      });
      const mesh = new Mesh(geo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      baseGroup.add(mesh);

      return { spec, mesh, mat, index: idx };
    });

    // Warm golden-emerald radial center glow nestled inside Ring 1
    const centerGlowTex = createRadialGlowTexture([
      [0, 'rgba(255, 250, 212, 0.92)'],
      [0.32, 'rgba(196, 240, 198, 0.58)'],
      [0.7, 'rgba(90, 196, 154, 0.18)'],
      [1, 'rgba(90, 196, 154, 0)']
    ]);
    textures.push(centerGlowTex);
    const centerGlowGeo = new PlaneGeometry(3.2, 3.2);
    geometries.push(centerGlowGeo);
    const centerGlowMat = new MeshBasicMaterial({
      map: centerGlowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78
    });
    materials.push(centerGlowMat);
    const centerGlow = new Mesh(centerGlowGeo, centerGlowMat);
    centerGlow.rotation.x = -Math.PI / 2;
    centerGlow.position.y = 0.09;
    baseGroup.add(centerGlow);

    // Expanding translucent golden-emerald ripple pulse ring sweeping 1st -> 2nd -> 3rd order
    const pulseRingTex = createRadialGlowTexture([
      [0, 'rgba(255, 248, 200, 0)'],
      [0.56, 'rgba(255, 242, 178, 0)'],
      [0.74, 'rgba(255, 242, 178, 0.78)'],
      [0.86, 'rgba(104, 218, 168, 0.55)'],
      [1, 'rgba(90, 196, 154, 0)']
    ]);
    textures.push(pulseRingTex);
    const pulseRingGeo = new PlaneGeometry(1.0, 1.0);
    geometries.push(pulseRingGeo);
    const pulseRingMat = new MeshBasicMaterial({
      map: pulseRingTex,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      opacity: 0
    });
    materials.push(pulseRingMat);
    const pulseRing = new Mesh(pulseRingGeo, pulseRingMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.y = 0.16;
    baseGroup.add(pulseRing);

    // ---- Floating Domino Cascade: 6 Sculpted Matte-Clay Domino Tiles ----
    const cascadeGroup = new Group();
    scene.add(cascadeGroup);

    const pipGeo = new SphereGeometry(0.036, 12, 10);
    pipGeo.scale(1, 1, 0.55);
    geometries.push(pipGeo);

    const dividerGeo = new RoundedBoxGeometry(0.28, 0.028, 0.235, 3, 0.012);
    geometries.push(dividerGeo);

    const dominoes = DOMINO_SPECS.map((spec, idx) => {
      const t = idx / (DOMINO_SPECS.length - 1); // 0 .. 1
      const width = 0.43;
      const depth = 0.21;
      const geo = sculptClayGeometry(
        new RoundedBoxGeometry(width, spec.height, depth, 6, 0.082),
        0.013,
        idx * 3.4 + 1.5
      );
      geometries.push(geo);

      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        emissive: spec.isKeystone ? '#34D399' : '#F5B73B',
        emissiveIntensity: 0
      });

      const pipMat = makeMatteClayMaterial(spec.pipColor, bumpMap, roughnessMap, materials, {
        bumpScale: 0.008
      });

      // Pivot positioned near lower portion of tile so domino tips forward naturally
      const pivot = new Group();
      const arcX = -1.78 + t * 3.56;
      const arcZ = -0.34 + Math.sin(t * Math.PI) * 0.56;
      const arcY = -0.02 + t * 0.28 + Math.sin(t * Math.PI) * 0.14;
      const baseYaw = -0.36 + t * 0.72;
      const basePos = new Vector3(arcX, arcY, arcZ);

      pivot.position.copy(basePos);
      pivot.rotation.set(0.05, baseYaw, -0.05);
      cascadeGroup.add(pivot);

      const body = new Mesh(geo, mat);
      body.position.y = spec.height * 0.28;
      body.castShadow = true;
      body.receiveShadow = true;
      pivot.add(body);

      // Subtle tactile cream-clay divider groove band
      const divider = new Mesh(dividerGeo, pipMat);
      divider.position.set(0, body.position.y, 0);
      pivot.add(divider);

      // Sculpted clay pips on front (+z) and back (-z) faces
      const addPips = (count, yCenter) => {
        const offsets =
          count === 1
            ? [[0, 0]]
            : count === 2
              ? [
                  [-0.078, 0.06],
                  [0.078, -0.06]
                ]
              : [];
        offsets.forEach(([ox, oy]) => {
          [1, -1].forEach(side => {
            const pip = new Mesh(pipGeo, pipMat);
            pip.position.set(ox, yCenter + oy, side * (depth * 0.5 + 0.004));
            pivot.add(pip);
          });
        });
      };

      addPips(spec.topPips, body.position.y + spec.height * 0.23);
      addPips(spec.bottomPips, body.position.y - spec.height * 0.23);

      return {
        spec,
        idx,
        pivot,
        mat,
        basePos,
        baseYaw,
        // Damped spring state for domino cascade tip, lift, & hover lean
        tip: 0,
        tipVel: 0,
        lift: 0,
        liftVel: 0,
        leanX: 0,
        leanXVel: 0,
        glow: 0,
        triggeredInWave: false
      };
    });

    // ---- Rising Golden Light Motes (28 steady + 16 cascade-burst slots) ----
    const STEADY_MOTES = 28;
    const BURST_MOTES = 16;
    const TOTAL_MOTES = STEADY_MOTES + BURST_MOTES;
    const motePositions = new Float32Array(TOTAL_MOTES * 3);
    const moteSizes = new Float32Array(TOTAL_MOTES);
    const moteAlphas = new Float32Array(TOTAL_MOTES);

    const motes = Array.from({ length: TOTAL_MOTES }, (_, i) => {
      const isBurst = i >= STEADY_MOTES;
      return {
        isBurst,
        active: !isBurst,
        age: isBurst ? 99 : Math.random() * 4.2,
        life: isBurst ? 1.4 : 3.0 + Math.random() * 2.5,
        x: (Math.random() - 0.5) * 3.4,
        y: -1.1 + Math.random() * 2.7,
        z: (Math.random() - 0.5) * 1.8,
        vx: (Math.random() - 0.5) * 0.14,
        vy: 0.34 + Math.random() * 0.3,
        vz: (Math.random() - 0.5) * 0.12,
        size: 0.15 + Math.random() * 0.2,
        twinkleSeed: Math.random() * Math.PI * 2
      };
    });

    const resetSteadyMote = m => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.25 + Math.sqrt(Math.random()) * 1.65;
      m.age = 0;
      m.life = 2.9 + Math.random() * 2.5;
      m.x = Math.cos(angle) * dist;
      m.y = -1.06 + Math.random() * 0.16;
      m.z = Math.sin(angle) * dist * 0.78;
      m.vx = (Math.random() - 0.5) * 0.12;
      m.vy = 0.34 + Math.random() * 0.32;
      m.vz = (Math.random() - 0.5) * 0.12;
      m.size = 0.15 + Math.random() * 0.21;
    };

    const sparkGeo = new BufferGeometry();
    sparkGeo.setAttribute('position', new BufferAttribute(motePositions, 3));
    sparkGeo.setAttribute('aSize', new BufferAttribute(moteSizes, 1));
    sparkGeo.setAttribute('aAlpha', new BufferAttribute(moteAlphas, 1));
    geometries.push(sparkGeo);

    const sparkMat = new ShaderMaterial({
      vertexShader: SPARK_VERTEX,
      fragmentShader: SPARK_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: NormalBlending
    });
    materials.push(sparkMat);

    const sparkPoints = new Points(sparkGeo, sparkMat);
    scene.add(sparkPoints);

    // ---- Pointer Parallax, Hover Domino Lean & Click Ripple Wave ----
    const pointerNdc = new Vector2(0, 0);
    const pointerSmooth = new Vector2(0, 0);
    const pointerWorld = new Vector3(0, 0.3, 0.1);
    const raycaster = new Raycaster();
    const interactionPlane = new Plane(new Vector3(0, 0, 1), -0.1);
    let pointerInside = false;
    let baseCamZ = 7.85;

    // Click-triggered sequential domino wave + expanding ring shockwave
    let waveActive = false;
    let waveElapsed = 0;
    let clickPulse = 0; // 0 -> 1 expanding shockwave across the 3 base rings
    let clickPulseActive = false;

    const spawnRippleBurst = () => {
      for (let i = STEADY_MOTES; i < TOTAL_MOTES; i++) {
        const m = motes[i];
        const angle = Math.random() * Math.PI * 2;
        const dist = 0.25 + Math.random() * 1.5;
        m.active = true;
        m.age = 0;
        m.life = 1.15 + Math.random() * 0.85;
        m.x = Math.cos(angle) * dist;
        m.y = -1.04 + Math.random() * 0.18;
        m.z = Math.sin(angle) * dist * 0.72;
        m.vx = Math.cos(angle) * (0.4 + Math.random() * 0.45);
        m.vy = 1.05 + Math.random() * 1.0;
        m.vz = Math.sin(angle) * (0.3 + Math.random() * 0.4);
        m.size = 0.2 + Math.random() * 0.2;
      }
    };

    const updateSize = () => {
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      const aspect = width / height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = aspect;
      // Generous ~18%+ cream breathing room on all 4 sides across 16:9, 16:10, and mobile
      baseCamZ = aspect < 1.45 ? 7.85 + (1.45 - aspect) * 3.9 : 7.85;
      camera.updateProjectionMatrix();
    };

    const onPointerMove = event => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointerInside = true;
    };

    const onPointerLeave = () => {
      pointerInside = false;
      pointerNdc.set(0, 0);
    };

    const onClick = () => {
      if (!interactive) return;
      waveActive = true;
      waveElapsed = 0;
      clickPulse = 0;
      clickPulseActive = true;
      dominoes.forEach(d => {
        d.triggeredInWave = false;
      });
      spawnRippleBurst();
    };

    const onContextLost = event => {
      event.preventDefault();
      setFallbackMode(true);
    };

    if (interactive) {
      container.addEventListener('pointermove', onPointerMove, { passive: true });
      container.addEventListener('pointerleave', onPointerLeave, { passive: true });
      container.addEventListener('click', onClick);
    }
    canvas.addEventListener('webglcontextlost', onContextLost);

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    updateSize();

    // ---- Main 60fps Animation Loop (with Offscreen & Hidden Auto-Pause) ----
    let raf = 0;
    let visible = true;
    let alive = true;
    let elapsed = 0;
    let lastTime = performance.now();

    const animate = now => {
      raf = 0;
      if (!alive || !visible || document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Smooth pointer parallax camera orbit
      const targetPx = pointerInside ? pointerNdc.x : 0;
      const targetPy = pointerInside ? pointerNdc.y : 0;
      const camLerp = 1 - Math.exp(-dt * 4.5);
      pointerSmooth.x += (targetPx - pointerSmooth.x) * camLerp;
      pointerSmooth.y += (targetPy - pointerSmooth.y) * camLerp;

      const orbitX = pointerSmooth.x * 1.15 + Math.sin(elapsed * 0.3) * 0.14;
      const orbitY = 1.38 + pointerSmooth.y * 0.52 + Math.cos(elapsed * 0.25) * 0.05;
      camera.position.set(orbitX, orbitY, baseCamZ - Math.abs(pointerSmooth.x) * 0.14);
      camera.lookAt(lookTarget);

      if (interactive && pointerInside) {
        raycaster.setFromCamera(pointerNdc, camera);
        raycaster.ray.intersectPlane(interactionPlane, pointerWorld);
      }

      // ---- Sequential Domino Cascade Wave Timer ----
      if (waveActive) {
        waveElapsed += dt;
        const stepDelay = 0.095;
        let allTriggered = true;
        for (let i = 0; i < dominoes.length; i++) {
          const dom = dominoes[i];
          if (!dom.triggeredInWave) {
            if (waveElapsed >= i * stepDelay) {
              dom.triggeredInWave = true;
              // Crisp forward cascade tip + joyful lift
              dom.tipVel += 5.4 + (dom.spec.isKeystone ? 0.6 : 0);
              dom.liftVel += 1.45;
              dom.glow = dom.spec.isKeystone ? 1.0 : 0.6;
            } else {
              allTriggered = false;
            }
          }
        }
        if (allTriggered && waveElapsed > dominoes.length * stepDelay + 0.1) {
          waveActive = false;
        }
      }

      // ---- Base 3 Concentric Emerald Rings Outward Ripple Pulse (1st -> 2nd -> 3rd) ----
      const ambientCycle = (elapsed * 0.38) % 1; // smooth outward sweep every ~2.6s
      if (clickPulseActive) {
        clickPulse += dt * 1.05;
        if (clickPulse >= 1) {
          clickPulse = 0;
          clickPulseActive = false;
        }
      }

      const activePulse = clickPulseActive ? clickPulse : ambientCycle;
      const pulseStrength = clickPulseActive ? 1.0 : 0.45;
      const ringScale = 0.9 + activePulse * 4.15;
      pulseRing.scale.set(ringScale, ringScale, 1);
      pulseRingMat.opacity = Math.sin(activePulse * Math.PI) * (clickPulseActive ? 0.85 : 0.42);

      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        const ringCenter = (i + 0.5) / rings.length; // ~0.16, 0.5, 0.83
        const waveProx = Math.exp(-Math.pow((activePulse - ringCenter) / 0.22, 2));
        const idleBreath = Math.sin(elapsed * 1.5 - i * 0.85) * 0.02;
        const liftY = idleBreath + waveProx * 0.065 * pulseStrength;
        const scalePulse = 1 + waveProx * 0.025 * pulseStrength;
        r.mesh.position.y = liftY;
        r.mesh.scale.set(scalePulse, scalePulse, 1 + waveProx * 0.08 * pulseStrength);
        r.mat.emissiveIntensity = 0.04 + waveProx * (clickPulseActive ? 0.34 : 0.12);
      }

      const breath = 0.5 + 0.5 * Math.sin(elapsed * 1.5);
      rippleLight.intensity = 1.2 + breath * 0.28 + (clickPulseActive ? Math.sin(clickPulse * Math.PI) * 1.35 : 0);
      centerGlowMat.opacity = Math.min(1, 0.72 + breath * 0.14 + (clickPulseActive ? 0.22 : 0));

      // ---- 6 Floating Dominoes: Staggered Harmonic Wave + Hover Lean + Spring Recovery ----
      const tipStiff = 18.0;
      const tipDamp = 4.6;
      const liftStiff = 16.0;
      const liftDamp = 4.8;

      for (let i = 0; i < dominoes.length; i++) {
        const dom = dominoes[i];
        const phase = i * 0.62;

        // Harmonic wave flowing from tile 1 -> tile 6
        const harmonicBob = Math.sin(elapsed * 1.75 - phase) * 0.095;
        const harmonicLean = Math.sin(elapsed * 1.75 - phase - 0.5) * 0.085;
        const harmonicSway = Math.cos(elapsed * 1.15 - phase * 0.8) * 0.032;

        // Pointer hover proximity subtly leans nearest dominoes forward along the cascade
        let hoverTargetTip = 0;
        let hoverTargetLeanX = 0;
        if (interactive && pointerInside) {
          const dx = dom.basePos.x - pointerWorld.x;
          const dy = dom.basePos.y + 0.25 - pointerWorld.y;
          const dist = Math.hypot(dx, dy);
          const radius = 1.4;
          if (dist < radius) {
            const prox = Math.pow(1 - dist / radius, 2);
            hoverTargetTip = prox * 0.34;
            hoverTargetLeanX = -dy * prox * 0.16;
          }
        }

        dom.tipVel += (-tipStiff * (dom.tip - hoverTargetTip) - tipDamp * dom.tipVel) * dt;
        dom.tip += dom.tipVel * dt;

        dom.liftVel += (-liftStiff * dom.lift - liftDamp * dom.liftVel) * dt;
        dom.lift += dom.liftVel * dt;

        dom.leanXVel += (-tipStiff * (dom.leanX - hoverTargetLeanX) - tipDamp * dom.leanXVel) * dt;
        dom.leanX += dom.leanXVel * dt;

        dom.glow *= Math.exp(-dt * 2.4);
        dom.mat.emissiveIntensity = dom.glow * (dom.spec.isKeystone ? 0.36 : 0.16);

        dom.pivot.position.set(
          dom.basePos.x + harmonicSway + dom.tip * 0.16,
          dom.basePos.y + harmonicBob + dom.lift,
          dom.basePos.z
        );

        // Tip forward to the right (-Z rotation) like a crisp domino cascade
        dom.pivot.rotation.set(
          0.05 + dom.leanX,
          dom.baseYaw + Math.sin(elapsed * 0.9 - phase) * 0.04,
          -0.05 - harmonicLean - dom.tip
        );
      }

      // ---- Rising Golden Light Motes ----
      for (let i = 0; i < TOTAL_MOTES; i++) {
        const m = motes[i];
        if (!m.active) {
          moteAlphas[i] = 0;
          continue;
        }
        m.age += dt;
        if (m.age >= m.life) {
          if (m.isBurst) {
            m.active = false;
            moteAlphas[i] = 0;
            continue;
          } else {
            resetSteadyMote(m);
          }
        }
        const t = m.age / m.life;
        m.x += (m.vx + Math.sin(elapsed * 1.7 + m.twinkleSeed) * 0.07) * dt;
        m.y += m.vy * dt;
        m.z += m.vz * dt;
        if (m.isBurst) {
          m.vx *= Math.exp(-dt * 1.7);
          m.vz *= Math.exp(-dt * 1.7);
          m.vy *= Math.exp(-dt * 0.85);
        }

        const fadeIn = Math.min(1, t / 0.16);
        const fadeOut = Math.pow(Math.max(0, 1 - t), 1.35);
        const twinkle = 0.72 + 0.28 * Math.sin(elapsed * 5.2 + m.twinkleSeed);

        motePositions[i * 3] = m.x;
        motePositions[i * 3 + 1] = m.y;
        motePositions[i * 3 + 2] = m.z;
        moteSizes[i] = m.size * (0.85 + 0.3 * twinkle);
        moteAlphas[i] = fadeIn * fadeOut * twinkle * (m.isBurst ? 0.95 : 0.82);
      }

      sparkGeo.attributes.position.needsUpdate = true;
      sparkGeo.attributes.aSize.needsUpdate = true;
      sparkGeo.attributes.aAlpha.needsUpdate = true;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!raf && alive && visible && !document.hidden) {
        lastTime = performance.now();
        raf = requestAnimationFrame(animate);
      }
    };

    const intersection = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      if (visible) startLoop();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    intersection.observe(container);

    const onVisibility = () => {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      } else if (visible) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Render frame 0 immediately and kick off animation loop
    animate(performance.now());
    startLoop();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (interactive) {
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerleave', onPointerLeave);
        container.removeEventListener('click', onClick);
      }
      canvas.removeEventListener('webglcontextlost', onContextLost);

      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      textures.forEach(t => t.dispose());
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch {}
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [fallbackMode, alt, interactive]);

  if (fallbackMode) {
    return fallbackSrc ? <img src={fallbackSrc} alt={alt} className="rb-clay-fallback-img" decoding="async" /> : null;
  }

  return (
    <div
      ref={containerRef}
      className={`rb-clay-stage${interactive ? ' rb-clay-stage--interactive' : ''}`}
      data-rb-clay-interactive={interactive ? 'true' : 'false'}
      data-rb-clay-mode="second-order"
    />
  );
};

export default SecondOrderClayScene;
