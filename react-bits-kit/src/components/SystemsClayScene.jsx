import React, { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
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
  Quaternion,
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
   Systems Thinking Orbital Loop & Stock-Flow Blueprint
   ========================================================================== */

const LOOP_RADIUS = 1.72;
const ANGLE_OFFSET = 0.66; // ~38 deg so all 4 nodes frame cleanly around central emerald hub

const NODE_SPECS = [
  { color: '#E88263', size: [0.56, 0.48, 0.56], radius: 0.2, angle: ANGLE_OFFSET + 0 }, // Coral
  { color: '#F3B796', size: [0.52, 0.52, 0.52], radius: 0.16, angle: ANGLE_OFFSET + Math.PI * 0.5 }, // Soft Peach
  { color: '#F4C864', size: [0.56, 0.46, 0.56], radius: 0.19, angle: ANGLE_OFFSET + Math.PI }, // Butter Gold
  { color: '#F28C4B', size: [0.52, 0.5, 0.52], radius: 0.17, angle: ANGLE_OFFSET + Math.PI * 1.5 } // Tangerine
];

const FLOW_BEAD_COUNT = 6;

/* ==========================================================================
   SystemsClayScene React Component (Module 3: Systems Thinking)
   ========================================================================== */

const SystemsClayScene = ({
  fallbackSrc = '../assets/sunlit-systems-hero.jpg',
  alt = 'Floating matte-clay emerald stock hub connected to four warm pastel nodes along a glowing orbital flow loop',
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
    const lookTarget = new Vector3(0, -0.04, 0);
    camera.position.set(0, 0.78, 7.55);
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
    const d = 4.2;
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

    // Warm golden-emerald inner light radiating from the central emerald stock hub
    const hubLight = new PointLight(0xffe9a8, 1.35, 6.2, 1.45);
    hubLight.position.set(0, 0.18, 0.15);
    scene.add(hubLight);

    // ---- Procedural Matte Clay Maps ----
    const { bumpMap, roughnessMap } = createClayTextures(61907);
    textures.push(bumpMap, roughnessMap);

    // ---- Studio Floor Soft Shadow Receiver ----
    const floorGeo = new PlaneGeometry(16, 16);
    geometries.push(floorGeo);
    const floorMat = new ShadowMaterial({ color: 0x7a5c44, opacity: 0.13 });
    materials.push(floorMat);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.48;
    floor.receiveShadow = true;
    scene.add(floor);

    const contactTex = createRadialGlowTexture([
      [0, 'rgba(64, 92, 76, 0.20)'],
      [0.48, 'rgba(84, 88, 76, 0.11)'],
      [0.82, 'rgba(92, 82, 68, 0.04)'],
      [1, 'rgba(92, 82, 68, 0)']
    ]);
    textures.push(contactTex);
    const contactGeo = new PlaneGeometry(5.2, 4.2);
    geometries.push(contactGeo);
    const contactMat = new MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false
    });
    materials.push(contactMat);
    const contactShadow = new Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0.04, -1.47, 0.02);
    scene.add(contactShadow);

    // ---- Tilted Orbital System Assembly ----
    const systemGroup = new Group();
    systemGroup.position.set(0, 0.08, 0);
    const baseTiltX = 0.48;
    const baseTiltZ = -0.11;
    systemGroup.rotation.set(baseTiltX, 0, baseTiltZ);
    scene.add(systemGroup);

    // ---- Central Stock Hub: Plump Sculpted Emerald Core Stone ----
    const hubGeo = sculptClayGeometry(new RoundedBoxGeometry(0.96, 0.74, 0.96, 8, 0.34), 0.022, 4.3);
    geometries.push(hubGeo);
    const hubMat = makeMatteClayMaterial('#3FA87F', bumpMap, roughnessMap, materials, {
      emissive: '#34D399',
      emissiveIntensity: 0.1
    });
    const hubMesh = new Mesh(hubGeo, hubMat);
    hubMesh.castShadow = true;
    hubMesh.receiveShadow = true;
    systemGroup.add(hubMesh);

    // Soft warm-emerald inner glow halo nestled around the stock hub
    const hubGlowTex = createRadialGlowTexture([
      [0, 'rgba(255, 250, 214, 0.85)'],
      [0.36, 'rgba(130, 224, 178, 0.45)'],
      [0.72, 'rgba(63, 168, 127, 0.12)'],
      [1, 'rgba(63, 168, 127, 0)']
    ]);
    textures.push(hubGlowTex);
    const hubGlowGeo = new PlaneGeometry(2.35, 2.35);
    geometries.push(hubGlowGeo);
    const hubGlowMat = new MeshBasicMaterial({
      map: hubGlowTex,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      opacity: 0.62
    });
    materials.push(hubGlowMat);
    const hubGlow = new Mesh(hubGlowGeo, hubGlowMat);
    hubGlow.rotation.x = -Math.PI / 2;
    hubGlow.position.y = -0.02;
    systemGroup.add(hubGlow);

    // Expanding Leverage Pulse Halo Ring (fires cleanly on click)
    const pulseHaloTex = createRadialGlowTexture([
      [0, 'rgba(255, 246, 196, 0)'],
      [0.58, 'rgba(255, 240, 172, 0)'],
      [0.76, 'rgba(255, 236, 152, 0.85)'],
      [0.88, 'rgba(84, 214, 158, 0.55)'],
      [1, 'rgba(63, 168, 127, 0)']
    ]);
    textures.push(pulseHaloTex);
    const pulseHaloGeo = new PlaneGeometry(1.0, 1.0);
    geometries.push(pulseHaloGeo);
    const pulseHaloMat = new MeshBasicMaterial({
      map: pulseHaloTex,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      opacity: 0
    });
    materials.push(pulseHaloMat);
    const pulseHalo = new Mesh(pulseHaloGeo, pulseHaloMat);
    pulseHalo.rotation.x = -Math.PI / 2;
    pulseHalo.position.y = 0.02;
    systemGroup.add(pulseHalo);

    // ---- Connected Orbital System Loop Ring (Warm Mint-Cream Clay Tube) ----
    const loopGeo = new TorusGeometry(LOOP_RADIUS, 0.088, 22, 72);
    loopGeo.rotateX(Math.PI / 2);
    sculptClayGeometry(loopGeo, 0.008, 9.2);
    geometries.push(loopGeo);
    const loopMat = makeMatteClayMaterial('#D6E8DC', bumpMap, roughnessMap, materials, {
      emissive: '#34D399',
      emissiveIntensity: 0.03
    });
    const loopMesh = new Mesh(loopGeo, loopMat);
    loopMesh.castShadow = true;
    loopMesh.receiveShadow = true;
    systemGroup.add(loopMesh);

    // ---- 4 Chunky Matte-Clay Nodes + Sculpted Clay Spoke Connectors ----
    const spokeGeo = new CapsuleGeometry(0.056, 1.0, 8, 14);
    geometries.push(spokeGeo);
    const spokeMat = makeMatteClayMaterial('#9ED0BA', bumpMap, roughnessMap, materials, {
      emissive: '#34D399',
      emissiveIntensity: 0.02
    });

    const collarGeo = new TorusGeometry(0.11, 0.032, 12, 24);
    geometries.push(collarGeo);
    const collarMat = makeMatteClayMaterial('#F8F0E2', bumpMap, roughnessMap, materials, {
      bumpScale: 0.008
    });

    const nodes = NODE_SPECS.map((spec, idx) => {
      const [w, h, dep] = spec.size;
      const geo = sculptClayGeometry(
        new RoundedBoxGeometry(w, h, dep, 6, spec.radius),
        0.016,
        idx * 3.1 + 1.9
      );
      geometries.push(geo);

      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        emissive: '#F5B73B',
        emissiveIntensity: 0
      });

      const mesh = new Mesh(geo, mat);
      const basePos = new Vector3(
        Math.cos(spec.angle) * LOOP_RADIUS,
        0,
        Math.sin(spec.angle) * LOOP_RADIUS
      );
      mesh.position.copy(basePos);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      systemGroup.add(mesh);

      // Sculpted clay connector spoke linking central emerald hub -> node
      const spoke = new Mesh(spokeGeo, spokeMat);
      spoke.castShadow = true;
      spoke.receiveShadow = true;
      systemGroup.add(spoke);

      // Subtle cream-clay joint collar where spoke enters node
      const collar = new Mesh(collarGeo, collarMat);
      systemGroup.add(collar);

      return {
        spec,
        idx,
        mesh,
        mat,
        spoke,
        collar,
        basePos,
        lift: 0,
        liftVel: 0,
        radial: 0,
        radialVel: 0,
        glow: 0,
        triggeredInPulse: false
      };
    });

    // ---- 6 Luminous Butter-Gold / Warm-White Clay Flow Beads Gliding on Loop ----
    const beadGeo = new SphereGeometry(0.115, 18, 14);
    beadGeo.scale(1.22, 0.92, 0.92); // subtle tactile clay droplet elongated along flow tangent
    geometries.push(beadGeo);

    const beads = Array.from({ length: FLOW_BEAD_COUNT }, (_, i) => {
      const isWarmWhite = i % 2 === 0;
      const mat = makeMatteClayMaterial(isWarmWhite ? '#FFF5D4' : '#F5C95D', bumpMap, roughnessMap, materials, {
        roughness: 0.86,
        bumpScale: 0.008,
        emissive: isWarmWhite ? '#FFE6A0' : '#F5B73B',
        emissiveIntensity: 0.24
      });
      const mesh = new Mesh(beadGeo, mat);
      mesh.castShadow = true;
      systemGroup.add(mesh);

      return {
        mesh,
        mat,
        baseAngle: (i / FLOW_BEAD_COUNT) * Math.PI * 2,
        isWarmWhite
      };
    });

    // ---- Rising Golden Light Motes (26 steady + 16 Leverage Pulse burst slots) ----
    const STEADY_MOTES = 26;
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
        life: isBurst ? 1.35 : 3.0 + Math.random() * 2.5,
        x: (Math.random() - 0.5) * 3.2,
        y: -1.1 + Math.random() * 2.6,
        z: (Math.random() - 0.5) * 2.2,
        vx: (Math.random() - 0.5) * 0.12,
        vy: 0.32 + Math.random() * 0.28,
        vz: (Math.random() - 0.5) * 0.1,
        size: 0.15 + Math.random() * 0.2,
        twinkleSeed: Math.random() * Math.PI * 2
      };
    });

    const resetSteadyMote = m => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.2 + Math.sqrt(Math.random()) * 1.75;
      m.age = 0;
      m.life = 2.8 + Math.random() * 2.5;
      m.x = Math.cos(angle) * dist;
      m.y = -0.85 + Math.random() * 0.45;
      m.z = Math.sin(angle) * dist * 0.72;
      m.vx = (Math.random() - 0.5) * 0.12;
      m.vy = 0.34 + Math.random() * 0.28;
      m.vz = (Math.random() - 0.5) * 0.12;
      m.size = 0.15 + Math.random() * 0.2;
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

    // ---- Pointer Parallax, Hover Node Nudge & Click Leverage Pulse ----
    const pointerNdc = new Vector2(0, 0);
    const pointerSmooth = new Vector2(0, 0);
    const pointerWorld = new Vector3(0, 0, 0);
    const pointerLocal = new Vector3(0, 0, 0);
    const raycaster = new Raycaster();
    const interactionPlane = new Plane(new Vector3(0, 0, 1), 0);
    let pointerInside = false;
    let baseCamZ = 7.55;

    // Hub spring & Leverage Pulse state
    let hubLift = 0;
    let hubLiftVel = 0;
    let hubGlowBoost = 0;
    let beadPhase = 0;
    let beadSpeedBoost = 0;
    let pulseActive = false;
    let pulseElapsed = 0;
    let haloProgress = 0;
    let haloActive = false;

    const spawnPulseSparks = () => {
      for (let i = STEADY_MOTES; i < TOTAL_MOTES; i++) {
        const m = motes[i];
        const angle = (i / BURST_MOTES) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 0.35 + Math.random() * 1.45;
        m.active = true;
        m.age = 0;
        m.life = 1.1 + Math.random() * 0.85;
        m.x = Math.cos(angle) * dist;
        m.y = -0.15 + Math.random() * 0.35;
        m.z = Math.sin(angle) * dist * 0.65;
        m.vx = Math.cos(angle) * (0.42 + Math.random() * 0.45);
        m.vy = 0.95 + Math.random() * 0.95;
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
      // Generous ~18%+ warm cream breathing room on all 4 sides across 16:9, 16:10, and mobile
      baseCamZ = aspect < 1.38 ? 7.55 + (1.38 - aspect) * 3.8 : 7.55;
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
      pulseActive = true;
      pulseElapsed = 0;
      haloActive = true;
      haloProgress = 0;
      hubLiftVel += 2.35;
      hubGlowBoost = 1.0;
      beadSpeedBoost = 2.65;
      nodes.forEach(n => {
        n.triggeredInPulse = false;
      });
      spawnPulseSparks();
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

    // Scratch vectors for spoke alignment (zero per-frame allocations)
    const upAxis = new Vector3(0, 1, 0);
    const spokeDir = new Vector3();
    const spokeMid = new Vector3();
    const spokeQuat = new Quaternion();
    const collarDir = new Vector3();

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

      // Smooth pointer camera orbit + subtle orbital plane tilt
      const targetPx = pointerInside ? pointerNdc.x : 0;
      const targetPy = pointerInside ? pointerNdc.y : 0;
      const camLerp = 1 - Math.exp(-dt * 4.5);
      pointerSmooth.x += (targetPx - pointerSmooth.x) * camLerp;
      pointerSmooth.y += (targetPy - pointerSmooth.y) * camLerp;

      const orbitX = pointerSmooth.x * 1.05 + Math.sin(elapsed * 0.28) * 0.12;
      const orbitY = 0.78 + pointerSmooth.y * 0.48 + Math.cos(elapsed * 0.24) * 0.05;
      camera.position.set(orbitX, orbitY, baseCamZ - Math.abs(pointerSmooth.x) * 0.12);
      camera.lookAt(lookTarget);

      // Gentle breathing tilt on the entire orbital system plane
      systemGroup.rotation.set(
        baseTiltX - pointerSmooth.y * 0.16 + Math.sin(elapsed * 0.65) * 0.04,
        pointerSmooth.x * 0.18 + Math.sin(elapsed * 0.42) * 0.05,
        baseTiltZ - pointerSmooth.x * 0.08 + Math.cos(elapsed * 0.55) * 0.03
      );

      if (interactive && pointerInside) {
        raycaster.setFromCamera(pointerNdc, camera);
        raycaster.ray.intersectPlane(interactionPlane, pointerWorld);
        pointerLocal.copy(pointerWorld);
        systemGroup.worldToLocal(pointerLocal);
      }

      // ---- Click Leverage Pulse Wave ----
      if (pulseActive) {
        pulseElapsed += dt;
        const stepDelay = 0.11;
        let allDone = true;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (!n.triggeredInPulse) {
            if (pulseElapsed >= i * stepDelay) {
              n.triggeredInPulse = true;
              n.liftVel += 2.6;
              n.radialVel += 1.4;
              n.glow = 1.0;
            } else {
              allDone = false;
            }
          }
        }
        if (allDone && pulseElapsed > nodes.length * stepDelay + 0.15) {
          pulseActive = false;
        }
      }

      if (haloActive) {
        haloProgress += dt * 1.15;
        if (haloProgress >= 1) {
          haloActive = false;
          haloProgress = 0;
        }
      }
      const haloScale = 1.1 + haloProgress * 3.6;
      pulseHalo.scale.set(haloScale, haloScale, 1);
      pulseHaloMat.opacity = haloActive ? Math.sin(haloProgress * Math.PI) * 0.85 : 0;

      // ---- Central Emerald Stock Hub Floating & Pulse ----
      const hubStiff = 16.0;
      const hubDamp = 4.6;
      hubLiftVel += (-hubStiff * hubLift - hubDamp * hubLiftVel) * dt;
      hubLift += hubLiftVel * dt;
      hubGlowBoost *= Math.exp(-dt * 2.1);

      const hubIdleY = Math.sin(elapsed * 1.45) * 0.085;
      const hubY = hubIdleY + hubLift;
      hubMesh.position.set(0, hubY, 0);
      hubMesh.rotation.set(
        Math.sin(elapsed * 0.55) * 0.08,
        elapsed * 0.24,
        Math.cos(elapsed * 0.48) * 0.07
      );

      const breath = 0.5 + 0.5 * Math.sin(elapsed * 1.55);
      hubMat.emissiveIntensity = 0.06 + breath * 0.08 + hubGlowBoost * 0.34;
      hubGlowMat.opacity = Math.min(1, 0.54 + breath * 0.14 + hubGlowBoost * 0.3);
      hubLight.intensity = 1.2 + breath * 0.26 + hubGlowBoost * 1.2;
      loopMat.emissiveIntensity = 0.02 + breath * 0.03 + hubGlowBoost * 0.18;
      spokeMat.emissiveIntensity = 0.02 + hubGlowBoost * 0.16;

      // ---- 4 Matte-Clay Nodes + Connected Sculpted Spokes ----
      const nodeStiff = 15.5;
      const nodeDamp = 4.5;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const phase = i * 1.57;
        const idleY = Math.sin(elapsed * 1.35 + phase) * 0.09;

        let hoverLift = 0;
        let hoverRadial = 0;
        if (interactive && pointerInside) {
          const dist = n.basePos.distanceTo(pointerLocal);
          if (dist < 1.35) {
            const prox = Math.pow(1 - dist / 1.35, 2);
            hoverLift = prox * 0.24;
            hoverRadial = prox * 0.14;
          }
        }

        n.liftVel += (-nodeStiff * (n.lift - hoverLift) - nodeDamp * n.liftVel) * dt;
        n.lift += n.liftVel * dt;

        n.radialVel += (-nodeStiff * (n.radial - hoverRadial) - nodeDamp * n.radialVel) * dt;
        n.radial += n.radialVel * dt;

        n.glow *= Math.exp(-dt * 2.2);
        n.mat.emissiveIntensity = n.glow * 0.28;

        const r = LOOP_RADIUS + n.radial;
        const nx = Math.cos(n.spec.angle) * r;
        const ny = idleY + n.lift;
        const nz = Math.sin(n.spec.angle) * r;

        n.mesh.position.set(nx, ny, nz);
        n.mesh.rotation.set(
          Math.sin(elapsed * 0.72 + phase) * 0.14,
          -n.spec.angle + Math.sin(elapsed * 0.5 + phase) * 0.12,
          Math.cos(elapsed * 0.65 + phase) * 0.12
        );

        // Keep each sculpted clay spoke physically joined between emerald hub and node
        spokeDir.set(nx, ny - hubY, nz);
        const totalDist = spokeDir.length();
        const span = Math.max(0.2, totalDist - 0.44);
        spokeDir.normalize();
        spokeMid.set(nx * 0.5, (hubY + ny) * 0.5, nz * 0.5);
        n.spoke.position.copy(spokeMid);
        spokeQuat.setFromUnitVectors(upAxis, spokeDir);
        n.spoke.quaternion.copy(spokeQuat);
        n.spoke.scale.set(1, span / 1.112, 1);

        // Position cream joint collar cleanly at node entry
        collarDir.copy(spokeDir);
        n.collar.position.set(
          nx - collarDir.x * 0.29,
          ny - collarDir.y * 0.29,
          nz - collarDir.z * 0.29
        );
        n.collar.lookAt(nx, ny, nz);
      }

      // ---- 6 Continuous Flow Beads Gliding Smoothly Along the Loop ----
      beadSpeedBoost *= Math.exp(-dt * 2.0);
      const angularSpeed = 0.68 + beadSpeedBoost;
      beadPhase += angularSpeed * dt;

      for (let i = 0; i < beads.length; i++) {
        const b = beads[i];
        const angle = b.baseAngle + beadPhase;
        const bx = Math.cos(angle) * LOOP_RADIUS;
        const bz = Math.sin(angle) * LOOP_RADIUS;
        const by = Math.sin(angle * 2 + elapsed * 1.4) * 0.035;
        b.mesh.position.set(bx, by, bz);
        // Orient elongated droplet along circular loop tangent
        b.mesh.rotation.set(0, -angle + Math.PI * 0.5, 0);
        const pulseScale = 1 + Math.min(0.28, beadSpeedBoost * 0.1);
        b.mesh.scale.setScalar(pulseScale);
        b.mat.emissiveIntensity = (b.isWarmWhite ? 0.24 : 0.2) + beadSpeedBoost * 0.2;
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
      data-rb-clay-mode="systems-thinking"
    />
  );
};

export default SystemsClayScene;
