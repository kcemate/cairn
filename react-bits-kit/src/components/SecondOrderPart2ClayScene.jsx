import React, { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PCFSoftShadowMap,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  Shape,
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
   Second-Order Part 2 Diorama Blueprint
   Two Matte-Clay Decision Portals above Concentric Emerald Ripple Rings:
   - Left: Solid Coral-Salmon One-Way Archway (Type 1 Door)
   - Right: Open Butter-Gold Two-Way Archway with Hinged Swing Door
            & Glowing Emerald Sphere Gliding Through
   - 3 Drifting Pastel Clay Pebbles + Golden Sparkles
   ========================================================================== */

const RING_SPECS = [
  { radius: 0.72, tube: 0.095, color: '#4FB88E', seed: 11.4, phase: 0.0 },
  { radius: 1.24, tube: 0.092, color: '#3FA87F', seed: 22.8, phase: 0.9 },
  { radius: 1.78, tube: 0.088, color: '#33936E', seed: 34.1, phase: 1.8 }
];

const PEBBLE_SPECS = [
  { color: '#F6C7AA', pos: [-0.22, 0.24, 0.34], r: 0.14, phase: 0.2, seed: 41.2 },
  { color: '#E88A6A', pos: [0.06, -0.02, 0.22], r: 0.11, phase: 1.6, seed: 53.7 },
  { color: '#F2E7D8', pos: [0.22, 0.36, -0.18], r: 0.12, phase: 2.9, seed: 67.3 }
];

function createArchFrameGeometry(isOpen, seed) {
  const outer = new Shape();
  const w = 0.72;
  const h = 0.82;
  outer.moveTo(-w, 0);
  outer.lineTo(-w, h);
  outer.absarc(0, h, w, Math.PI, 0, true);
  outer.lineTo(w, 0);
  outer.closePath();

  if (isOpen) {
    const hole = new Path();
    const iw = 0.48;
    const ih = 0.78;
    hole.moveTo(-iw, 0.04);
    hole.lineTo(-iw, ih);
    hole.absarc(0, ih, iw, Math.PI, 0, true);
    hole.lineTo(iw, 0.04);
    hole.closePath();
    outer.holes.push(hole);
  }

  const geo = new ExtrudeGeometry(outer, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.055,
    bevelSegments: 5,
    curveSegments: 24
  });
  geo.translate(0, 0, -0.11);
  return sculptClayGeometry(geo, 0.015, seed);
}

function createClosedDoorPanelGeometry(seed) {
  const shape = new Shape();
  const iw = 0.46;
  const ih = 0.76;
  shape.moveTo(-iw, 0.04);
  shape.lineTo(-iw, ih);
  shape.absarc(0, ih, iw, Math.PI, 0, true);
  shape.lineTo(iw, 0.04);
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 4,
    curveSegments: 22
  });
  geo.translate(0, 0, -0.05);
  return sculptClayGeometry(geo, 0.012, seed);
}

function createSwingDoorGeometry() {
  const shape = new Shape();
  const w = 0.42;
  const h = 0.68;
  shape.moveTo(0, 0);
  shape.lineTo(0, h);
  shape.quadraticCurveTo(0, h + 0.3, w, h + 0.14);
  shape.lineTo(w, 0);
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.02,
    bevelSegments: 4,
    curveSegments: 16
  });
  geo.translate(0, 0, -0.0375);
  return sculptClayGeometry(geo, 0.01, 74.5);
}

const SecondOrderPart2ClayScene = ({
  fallbackSrc = './assets/sunlit-so2-hero.jpg',
  alt = 'Sculpted coral one-way clay archway and open butter-gold reversible doorway with a glowing emerald sphere floating above concentric ripple rings',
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
    renderer.toneMappingExposure = 1.05;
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
    const camera = new PerspectiveCamera(34, 16 / 9, 0.1, 45);
    const lookTarget = new Vector3(0, 0.02, 0);
    camera.position.set(0.15, 1.38, 7.95);
    camera.lookAt(lookTarget);

    // ---- Matching Sunlit Studio Lighting Rig ----
    const hemiLight = new HemisphereLight(0xfffdf8, 0xe8cbb4, 1.44);
    scene.add(hemiLight);

    const keyLight = new DirectionalLight(0xfff8ec, 1.52);
    keyLight.position.set(-4.4, 7.2, 5.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.5;
    keyLight.shadow.camera.far = 22;
    const d = 4.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.radius = 5;
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0xffe9cf, 0.62);
    rimLight.position.set(4.8, 3.0, -3.6);
    scene.add(rimLight);

    const emeraldGlow = new PointLight(0x7be0b4, 1.05, 5.2, 1.5);
    emeraldGlow.position.set(1.08, 0.36, 0.4);
    scene.add(emeraldGlow);

    const { bumpMap, roughnessMap } = createClayTextures(68321);
    textures.push(bumpMap, roughnessMap);

    // ---- Grounded Studio Shadow Floor ----
    const floorGeo = new PlaneGeometry(16, 16);
    geometries.push(floorGeo);
    const floorMat = new ShadowMaterial({ color: 0x7a5c44, opacity: 0.14 });
    materials.push(floorMat);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.36;
    floor.receiveShadow = true;
    scene.add(floor);

    const contactTex = createRadialGlowTexture([
      [0, 'rgba(62, 96, 80, 0.22)'],
      [0.54, 'rgba(84, 88, 76, 0.10)'],
      [0.86, 'rgba(92, 82, 68, 0.03)'],
      [1, 'rgba(92, 82, 68, 0)']
    ]);
    textures.push(contactTex);
    const contactGeo = new PlaneGeometry(5.6, 3.6);
    geometries.push(contactGeo);
    const contactMat = new MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false
    });
    materials.push(contactMat);
    const contactShadow = new Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -1.35, 0);
    scene.add(contactShadow);

    const rigGroup = new Group();
    scene.add(rigGroup);

    // ---- 1. Concentric Matte-Clay Emerald Ripple Rings ----
    const ringsGroup = new Group();
    ringsGroup.position.set(0, -1.16, 0.05);
    rigGroup.add(ringsGroup);

    const ringMeshes = RING_SPECS.map((spec) => {
      const geo = new TorusGeometry(spec.radius, spec.tube, 18, 64);
      geo.rotateX(Math.PI / 2);
      sculptClayGeometry(geo, 0.014, spec.seed);
      geometries.push(geo);
      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        roughness: 0.94,
        emissive: '#34D399',
        emissiveIntensity: 0.06
      });
      const mesh = new Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      ringsGroup.add(mesh);
      return { mesh, spec };
    });

    // Subtle expanding click halo on ripple plane
    const haloTex = createRadialGlowTexture([
      [0, 'rgba(255, 246, 196, 0)'],
      [0.58, 'rgba(255, 240, 172, 0)'],
      [0.78, 'rgba(255, 234, 152, 0.80)'],
      [0.90, 'rgba(84, 214, 158, 0.45)'],
      [1, 'rgba(63, 168, 127, 0)']
    ]);
    textures.push(haloTex);
    const haloGeo = new PlaneGeometry(1, 1);
    geometries.push(haloGeo);
    const haloMat = new MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      opacity: 0
    });
    materials.push(haloMat);
    const rippleHalo = new Mesh(haloGeo, haloMat);
    rippleHalo.rotation.x = -Math.PI / 2;
    rippleHalo.position.set(0, -1.04, 0.05);
    rigGroup.add(rippleHalo);

    // ---- 2. Left Portal: Solid Coral-Salmon One-Way Door (Type 1) ----
    const coralPortal = new Group();
    coralPortal.position.set(-1.12, -0.64, 0.06);
    coralPortal.rotation.y = 0.2;
    rigGroup.add(coralPortal);

    const coralMat = makeMatteClayMaterial('#EA8768', bumpMap, roughnessMap, materials, {
      roughness: 0.93
    });
    const coralInnerMat = makeMatteClayMaterial('#DE7A5C', bumpMap, roughnessMap, materials, {
      roughness: 0.94
    });

    const coralBaseGeo = sculptClayGeometry(new RoundedBoxGeometry(1.72, 0.24, 0.46, 6, 0.1), 0.012, 19.3);
    const coralArchGeo = createArchFrameGeometry(true, 25.6);
    const coralInsetGeo = createClosedDoorPanelGeometry(31.4);
    geometries.push(coralBaseGeo, coralArchGeo, coralInsetGeo);

    const coralBase = new Mesh(coralBaseGeo, coralMat);
    coralBase.position.set(0, 0.06, 0);
    const coralArch = new Mesh(coralArchGeo, coralMat);
    coralArch.position.set(0, 0.12, 0);
    const coralInset = new Mesh(coralInsetGeo, coralInnerMat);
    coralInset.position.set(0, 0.12, -0.02);

    [coralBase, coralArch, coralInset].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      coralPortal.add(m);
    });

    // ---- 3. Right Portal: Open Butter-Gold Two-Way Door (Type 2) ----
    const goldPortal = new Group();
    goldPortal.position.set(1.12, -0.64, 0.06);
    goldPortal.rotation.y = -0.22;
    rigGroup.add(goldPortal);

    const goldMat = makeMatteClayMaterial('#F5CC66', bumpMap, roughnessMap, materials, {
      roughness: 0.92,
      emissive: '#F5B73B',
      emissiveIntensity: 0.04
    });
    const goldDoorMat = makeMatteClayMaterial('#EAB951', bumpMap, roughnessMap, materials, {
      roughness: 0.93
    });

    const goldBaseGeo = sculptClayGeometry(new RoundedBoxGeometry(1.72, 0.24, 0.46, 6, 0.1), 0.012, 43.1);
    const goldArchGeo = createArchFrameGeometry(true, 49.7);
    geometries.push(goldBaseGeo, goldArchGeo);

    const goldBase = new Mesh(goldBaseGeo, goldMat);
    goldBase.position.set(0, 0.06, 0);
    const goldArch = new Mesh(goldArchGeo, goldMat);
    goldArch.position.set(0, 0.12, 0);
    [goldBase, goldArch].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      goldPortal.add(m);
    });

    // Hinged reversible swing door seated cleanly inside the beveled arch jamb & sill
    const doorPivot = new Group();
    doorPivot.position.set(-0.41, 0.225, 0.0);
    goldPortal.add(doorPivot);

    const swingDoorGeo = createSwingDoorGeometry();
    geometries.push(swingDoorGeo);
    const swingDoor = new Mesh(swingDoorGeo, goldDoorMat);
    swingDoor.castShadow = true;
    swingDoor.receiveShadow = true;
    doorPivot.add(swingDoor);

    // Two little matte-clay hinge pins
    const hingeGeo = new CylinderGeometry(0.038, 0.038, 0.14, 12);
    geometries.push(hingeGeo);
    [-0.18, 0.26].forEach((hy) => {
      const hinge = new Mesh(hingeGeo, goldDoorMat);
      hinge.position.set(0, 0.44 + hy, 0.04);
      doorPivot.add(hinge);
    });

    // Glowing emerald clay orb gliding reversibly through the open doorway
    const orbGeo = sculptClayGeometry(new SphereGeometry(0.28, 28, 22), 0.015, 88.2);
    geometries.push(orbGeo);
    const orbMat = makeMatteClayMaterial('#4BC296', bumpMap, roughnessMap, materials, {
      roughness: 0.88,
      emissive: '#34D399',
      emissiveIntensity: 0.16
    });
    const orbMesh = new Mesh(orbGeo, orbMat);
    orbMesh.position.set(0.14, 0.78, 0.18);
    orbMesh.castShadow = true;
    orbMesh.receiveShadow = true;
    goldPortal.add(orbMesh);

    // ---- 4. Drifting Pastel Clay Pebbles ----
    const pebbles = PEBBLE_SPECS.map((spec) => {
      const geo = sculptClayGeometry(new SphereGeometry(spec.r, 20, 16), 0.01, spec.seed);
      geometries.push(geo);
      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        roughness: 0.94
      });
      const mesh = new Mesh(geo, mat);
      const basePos = new Vector3(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.position.copy(basePos);
      mesh.castShadow = true;
      rigGroup.add(mesh);
      return { mesh, spec, basePos };
    });

    // ---- 5. Floating Golden Sparkles ----
    const SPARK_COUNT = 22;
    const sparkPositions = new Float32Array(SPARK_COUNT * 3);
    const sparkSizes = new Float32Array(SPARK_COUNT);
    const sparkAlphas = new Float32Array(SPARK_COUNT);
    const sparkMeta = Array.from({ length: SPARK_COUNT }, (_, i) => ({
      x: -2.0 + ((i * 37) % 100) / 100 * 4.0,
      z: -0.9 + ((i * 23) % 100) / 100 * 1.8,
      speed: 0.2 + ((i * 19) % 10) * 0.018,
      phase: ((i * 61) % 100) / 100,
      size: 0.13 + ((i * 13) % 10) * 0.014,
      drift: 0.07 + ((i * 11) % 10) * 0.008
    }));

    const sparkGeo = new BufferGeometry();
    sparkGeo.setAttribute('position', new BufferAttribute(sparkPositions, 3));
    sparkGeo.setAttribute('aSize', new BufferAttribute(sparkSizes, 1));
    sparkGeo.setAttribute('aAlpha', new BufferAttribute(sparkAlphas, 1));
    geometries.push(sparkGeo);

    const sparkMat = new ShaderMaterial({
      vertexShader: SPARK_VERTEX,
      fragmentShader: SPARK_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: NormalBlending
    });
    materials.push(sparkMat);
    const sparks = new Points(sparkGeo, sparkMat);
    rigGroup.add(sparks);

    // ---- Pointer Interactivity & Click Ripple / Swing Pulse ----
    const pointerNdc = new Vector2();
    let pointerActive = false;
    let curRigRotY = 0;
    let curRigRotX = 0;
    let pulseAge = 10;

    const onPointerMove = (e) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onPointerDown = () => {
      if (!interactive) return;
      pulseAge = 0;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let isVisible = true;
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
            },
            { threshold: 0.05 }
          )
        : null;
    if (io) io.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;
      pulseAge += dt;

      const k = 1 - Math.exp(-5.0 * dt);
      const targetY = pointerActive ? pointerNdc.x * 0.24 : Math.sin(elapsed * 0.48) * 0.06;
      const targetX = pointerActive ? -pointerNdc.y * 0.12 : Math.cos(elapsed * 0.42) * 0.03;
      curRigRotY += (targetY - curRigRotY) * k;
      curRigRotX += (targetX - curRigRotX) * k;
      rigGroup.rotation.set(curRigRotX, curRigRotY, 0);

      // Portals gentle hover
      coralPortal.position.y = -0.64 + Math.sin(elapsed * 1.05) * 0.055;
      goldPortal.position.y = -0.64 + Math.sin(elapsed * 1.15 + 1.2) * 0.07;

      // Reversible two-way swing door + emerald orb gliding smoothly back & forth
      const swingKick = pulseAge < 1.25 ? Math.sin((pulseAge / 1.25) * Math.PI) * 0.55 : 0;
      doorPivot.rotation.y = -1.05 + Math.sin(elapsed * 0.9) * 0.24 - swingKick;

      const orbZ = Math.sin(elapsed * 1.1) * 0.42 + (pulseAge < 1.25 ? Math.sin((pulseAge / 1.25) * Math.PI) * 0.25 : 0);
      orbMesh.position.set(0.12 + Math.cos(elapsed * 0.9) * 0.06, 0.78 + Math.sin(elapsed * 1.6) * 0.07, orbZ);
      orbMesh.rotation.y = elapsed * 0.65;

      // Concentric ripple ring wave
      ringMeshes.forEach(({ mesh, spec }, idx) => {
        const waveDelay = idx * 0.14;
        const clickWave =
          pulseAge > waveDelay && pulseAge < waveDelay + 0.7
            ? Math.sin(((pulseAge - waveDelay) / 0.7) * Math.PI) * 0.09
            : 0;
        mesh.position.y = Math.sin(elapsed * 1.35 - spec.phase) * 0.035 + clickWave;
        const sc = 1 + clickWave * 0.45;
        mesh.scale.set(sc, 1, sc);
      });

      if (pulseAge < 1.1) {
        const p = pulseAge / 1.1;
        const s = 1.6 + p * 3.4;
        rippleHalo.scale.set(s, s, 1);
        haloMat.opacity = Math.sin(p * Math.PI) * 0.68;
      } else {
        haloMat.opacity = 0;
      }

      // Drifting pebbles
      pebbles.forEach(({ mesh, spec, basePos }) => {
        mesh.position.set(
          basePos.x + Math.sin(elapsed * 0.95 + spec.phase) * 0.09,
          basePos.y + Math.cos(elapsed * 1.25 + spec.phase) * 0.1,
          basePos.z + Math.sin(elapsed * 0.75 + spec.phase) * 0.08
        );
      });

      // Golden sparkles
      const boost = pulseAge < 1.0 ? 1.35 : 1.0;
      const posAttr = sparkGeo.attributes.position;
      const sizeAttr = sparkGeo.attributes.aSize;
      const alphaAttr = sparkGeo.attributes.aAlpha;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const m = sparkMeta[i];
        const t = (elapsed * m.speed + m.phase) % 1;
        const y = -0.95 + t * 2.55;
        const x = m.x + Math.sin(elapsed * 1.0 + i) * m.drift;
        const z = m.z + Math.cos(elapsed * 0.8 + i * 1.1) * m.drift;
        posAttr.setXYZ(i, x, y, z);
        sizeAttr.setX(i, m.size * boost);
        alphaAttr.setX(i, Math.sin(t * Math.PI) * 0.72);
      }
      posAttr.needsUpdate = true;
      sizeAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    let contextLost = false;
    const onContextLost = (e) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setFallbackMode(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    const onVisibility = () => {
      if (contextLost) return;
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    rafId = requestAnimationFrame(animate);

    return () => {
      contextLost = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
      if (io) io.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch {}
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [alt, fallbackMode, interactive]);

  if (fallbackMode) {
    return (
      <div className="rb-clay-stage rb-clay-stage--static" data-rb-clay-mode="second-order-part-2">
        <img src={fallbackSrc} alt={alt} className="rb-clay-fallback-img" decoding="async" />
      </div>
    );
  }

  return <div ref={containerRef} className="rb-clay-stage" data-rb-clay-mode="second-order-part-2" />;
};

export default SecondOrderPart2ClayScene;
