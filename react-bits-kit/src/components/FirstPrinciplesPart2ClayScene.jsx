import React, { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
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
  Shape,
  SphereGeometry,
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
   First Principles Part 2 Diorama Blueprint
   3 Foundational Matte-Clay Fact Strata (Nature · Rule · Goal)
   + Soaring Coral Clay Origami Glider / Wright Wind-Tunnel Wing
   + 3 Drifting Clay Airflow Pebbles
   ========================================================================== */

const STRATA_SPECS = [
  {
    color: '#3FA87F', // Bedrock emerald-teal (What nature fixes)
    size: [2.75, 0.34, 1.75],
    radius: 0.14,
    y: -0.94,
    phase: 0.0,
    amp: 0.032,
    seed: 5.2,
    emissive: '#34D399',
    emissiveIntensity: 0.08
  },
  {
    color: '#DCE9DF', // Soft sage-cream (What a written rule says)
    size: [2.32, 0.30, 1.48],
    radius: 0.13,
    y: -0.44,
    phase: 1.4,
    amp: 0.048,
    seed: 14.7
  },
  {
    color: '#F5CC6A', // Warm butter-gold (What you want — Real Goal)
    size: [1.88, 0.28, 1.22],
    radius: 0.12,
    y: 0.04,
    phase: 2.7,
    amp: 0.062,
    seed: 29.1
  }
];

const WAKE_PEBBLES = [
  { color: '#F6C2A2', pos: [-1.42, 0.56, -0.26], scale: [0.24, 0.17, 0.22], phase: 0.4, seed: 41.3 },
  { color: '#F2E7D8', pos: [-1.96, 0.24, 0.22], scale: [0.19, 0.14, 0.18], phase: 1.9, seed: 52.8 },
  { color: '#F4A974', pos: [1.62, 0.48, -0.34], scale: [0.21, 0.15, 0.19], phase: 3.1, seed: 64.5 }
];

function createWingHalfGeometry(side) {
  // Sculpted matte-clay swept delta wing panel
  const shape = new Shape();
  shape.moveTo(0, 0.92); // Nose tip
  shape.quadraticCurveTo(side * 0.44, 0.24, side * 0.92, -0.64); // Outer leading edge
  shape.quadraticCurveTo(side * 0.48, -0.58, 0, -0.42); // Trailing edge back to spine
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.032,
    bevelSegments: 5,
    curveSegments: 16
  });
  geo.rotateX(-Math.PI / 2);
  // Slight gentle dihedral upward lift on each wing half
  geo.rotateZ(side * 0.16);
  return sculptClayGeometry(geo, 0.008, side > 0 ? 18.2 : 27.6);
}

function createKeelGeometry() {
  // Paper-airplane center belly fold running nose (-Z) to tail (+Z), dipping down (-Y)
  const shape = new Shape();
  shape.moveTo(0.88, 0.0); // Nose tip (maps to -Z after rotateY)
  shape.lineTo(-0.42, 0.0); // Top spine at tail
  shape.quadraticCurveTo(-0.46, -0.22, -0.34, -0.28); // Soft rounded tail keel corner
  shape.quadraticCurveTo(0.18, -0.14, 0.88, 0.0); // Swept belly crease to nose
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.026,
    bevelSize: 0.022,
    bevelSegments: 4,
    curveSegments: 12
  });
  geo.translate(0, 0, -0.03);
  // Map +X (nose) -> -Z so it aligns identically with the swept wing nose
  geo.rotateY(Math.PI / 2);
  return sculptClayGeometry(geo, 0.005, 33.4);
}

/* ==========================================================================
   FirstPrinciplesPart2ClayScene React Component
   ========================================================================== */

const FirstPrinciplesPart2ClayScene = ({
  fallbackSrc = './assets/sunlit-fp2-hero.jpg',
  alt = 'A floating coral matte-clay glider soaring above three stacked emerald, sage, and butter-gold foundational clay layers',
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
    const lookTarget = new Vector3(0, 0.04, 0);
    camera.position.set(0.25, 1.32, 7.65);
    camera.lookAt(lookTarget);

    // ---- Matching Sunlit Studio Lighting Rig ----
    const hemiLight = new HemisphereLight(0xfffdf8, 0xe8cbb4, 1.42);
    scene.add(hemiLight);

    const keyLight = new DirectionalLight(0xfff8ec, 1.5);
    keyLight.position.set(-4.2, 7.0, 5.2);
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

    const rimLight = new DirectionalLight(0xffe9cf, 0.58);
    rimLight.position.set(4.8, 3.2, -3.4);
    scene.add(rimLight);

    const baseGlowLight = new PointLight(0xffe9a8, 1.15, 5.8, 1.45);
    baseGlowLight.position.set(0, -0.35, 0.4);
    scene.add(baseGlowLight);

    const { bumpMap, roughnessMap } = createClayTextures(94217);
    textures.push(bumpMap, roughnessMap);

    // ---- Grounded Studio Shadow Floor ----
    const floorGeo = new PlaneGeometry(16, 16);
    geometries.push(floorGeo);
    const floorMat = new ShadowMaterial({ color: 0x7a5c44, opacity: 0.14 });
    materials.push(floorMat);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.48;
    floor.receiveShadow = true;
    scene.add(floor);

    const contactTex = createRadialGlowTexture([
      [0, 'rgba(62, 92, 76, 0.22)'],
      [0.48, 'rgba(84, 88, 76, 0.11)'],
      [0.84, 'rgba(92, 82, 68, 0.03)'],
      [1, 'rgba(92, 82, 68, 0)']
    ]);
    textures.push(contactTex);
    const contactGeo = new PlaneGeometry(4.8, 3.4);
    geometries.push(contactGeo);
    const contactMat = new MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false
    });
    materials.push(contactMat);
    const contactShadow = new Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0.02, -1.47, 0.02);
    scene.add(contactShadow);

    // ---- 1. Three Stacked Foundational Clay Strata ----
    const strataGroup = new Group();
    strataGroup.rotation.y = -0.22;
    scene.add(strataGroup);

    const strataMeshes = STRATA_SPECS.map((spec) => {
      const geo = sculptClayGeometry(
        new RoundedBoxGeometry(spec.size[0], spec.size[1], spec.size[2], 7, spec.radius),
        0.018,
        spec.seed
      );
      geometries.push(geo);
      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        roughness: 0.94,
        emissive: spec.emissive,
        emissiveIntensity: spec.emissiveIntensity || 0
      });
      const mesh = new Mesh(geo, mat);
      mesh.position.y = spec.y;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      strataGroup.add(mesh);
      return { mesh, spec };
    });

    // Subtle expanding lift halo on click
    const haloTex = createRadialGlowTexture([
      [0, 'rgba(255, 246, 196, 0)'],
      [0.60, 'rgba(255, 240, 172, 0)'],
      [0.78, 'rgba(255, 236, 152, 0.82)'],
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
    const liftHalo = new Mesh(haloGeo, haloMat);
    liftHalo.rotation.x = -Math.PI / 2;
    liftHalo.position.set(0, 0.18, 0);
    scene.add(liftHalo);

    // ---- 2. Soaring Coral Matte-Clay Origami Glider / Wing ----
    const gliderGroup = new Group();
    const gliderBasePos = new Vector3(0.12, 0.96, 0.1);
    gliderGroup.position.copy(gliderBasePos);
    scene.add(gliderGroup);

    const gliderMat = makeMatteClayMaterial('#F28360', bumpMap, roughnessMap, materials, {
      roughness: 0.91,
      emissive: '#FF7A30',
      emissiveIntensity: 0.04
    });

    const leftWingGeo = createWingHalfGeometry(-1);
    const rightWingGeo = createWingHalfGeometry(1);
    const keelGeo = createKeelGeometry();
    geometries.push(leftWingGeo, rightWingGeo, keelGeo);

    const leftWing = new Mesh(leftWingGeo, gliderMat);
    const rightWing = new Mesh(rightWingGeo, gliderMat);
    const keel = new Mesh(keelGeo, gliderMat);
    keel.position.set(0, 0.01, 0);

    [leftWing, rightWing, keel].forEach((part) => {
      part.castShadow = true;
      part.receiveShadow = true;
      gliderGroup.add(part);
    });

    // Nose accent bead in warm butter-cream
    const noseMat = makeMatteClayMaterial('#F7D68A', bumpMap, roughnessMap, materials, {
      roughness: 0.92
    });
    const noseGeo = new SphereGeometry(0.085, 20, 16);
    noseGeo.scale(1.0, 0.72, 1.3);
    geometries.push(noseGeo);
    const noseMesh = new Mesh(noseGeo, noseMat);
    noseMesh.position.set(0, 0.02, -0.84);
    gliderGroup.add(noseMesh);

    // ---- 3. Three Floating Clay Airflow Pebbles ----
    const wakePebbles = WAKE_PEBBLES.map((spec) => {
      const geo = new SphereGeometry(1, 24, 18);
      geo.scale(spec.scale[0], spec.scale[1], spec.scale[2]);
      sculptClayGeometry(geo, 0.015, spec.seed);
      geometries.push(geo);
      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        roughness: 0.94
      });
      const mesh = new Mesh(geo, mat);
      const basePos = new Vector3(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.position.copy(basePos);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return { mesh, spec, basePos };
    });

    // ---- 4. Rising Golden Wind-Tunnel Sparkle Motes ----
    const SPARK_COUNT = 24;
    const sparkPositions = new Float32Array(SPARK_COUNT * 3);
    const sparkSizes = new Float32Array(SPARK_COUNT);
    const sparkAlphas = new Float32Array(SPARK_COUNT);
    const sparkMeta = Array.from({ length: SPARK_COUNT }, (_, i) => ({
      x: -2.1 + ((i * 43) % 100) / 100 * 4.2,
      z: -1.1 + ((i * 29) % 100) / 100 * 2.2,
      speed: 0.22 + ((i * 17) % 10) * 0.02,
      phase: ((i * 59) % 100) / 100,
      size: 0.14 + ((i * 13) % 10) * 0.015,
      drift: 0.08 + ((i * 11) % 10) * 0.01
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
    scene.add(sparks);

    // ---- Pointer Interactivity & Click Wind-Tunnel Lift Surge ----
    const raycaster = new Raycaster();
    const pointerPlane = new Plane(new Vector3(0, 0, 1), 0);
    const pointerNdc = new Vector2();
    const pointerWorld = new Vector3();
    let pointerActive = false;
    let targetYaw = -0.58;
    let targetPitch = 0.18;
    let targetRoll = -0.22;
    let curYaw = targetYaw;
    let curPitch = targetPitch;
    let curRoll = targetRoll;
    let surgeAge = 10;

    const onPointerMove = (e) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(pointerPlane, pointerWorld)) {
        pointerActive = true;
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onPointerDown = () => {
      if (!interactive) return;
      surgeAge = 0;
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
      surgeAge += dt;

      const surgeLift = surgeAge < 1.05 ? Math.sin((surgeAge / 1.05) * Math.PI) * 0.34 : 0;
      const surgeRoll = surgeAge < 1.05 ? Math.sin((surgeAge / 1.05) * Math.PI * 2) * 0.16 : 0;

      // 1. Strata breathing & gentle lift ripple on click
      strataMeshes.forEach(({ mesh, spec }, idx) => {
        const layerRipple =
          surgeAge > idx * 0.08 && surgeAge < idx * 0.08 + 0.6
            ? Math.sin(((surgeAge - idx * 0.08) / 0.6) * Math.PI) * 0.08
            : 0;
        mesh.position.y = spec.y + Math.sin(elapsed * 1.15 + spec.phase) * spec.amp + layerRipple;
        mesh.rotation.z = Math.cos(elapsed * 0.72 + spec.phase) * 0.022;
        mesh.rotation.x = Math.sin(elapsed * 0.64 + spec.phase) * 0.018;
      });

      // 2. Glider soaring & cursor wind-tunnel banking
      const baseYaw = -0.62 + Math.sin(elapsed * 0.65) * 0.12;
      const basePitch = 0.22 + Math.sin(elapsed * 1.15) * 0.07;
      const baseRoll = -0.22 + Math.cos(elapsed * 0.92) * 0.1;

      if (pointerActive) {
        targetYaw = baseYaw + pointerNdc.x * 0.38;
        targetPitch = basePitch + pointerNdc.y * 0.24;
        targetRoll = baseRoll - pointerNdc.x * 0.32;
      } else {
        targetYaw = baseYaw;
        targetPitch = basePitch;
        targetRoll = baseRoll;
      }

      const k = 1 - Math.exp(-5.5 * dt);
      curYaw += (targetYaw - curYaw) * k;
      curPitch += (targetPitch - curPitch) * k;
      curRoll += (targetRoll - curRoll) * k;

      const gliderBob = Math.sin(elapsed * 1.32) * 0.11;
      const gliderSwayX = Math.cos(elapsed * 0.78) * 0.09 + (pointerActive ? pointerNdc.x * 0.24 : 0);
      gliderGroup.position.set(
        gliderBasePos.x + gliderSwayX,
        gliderBasePos.y + gliderBob + surgeLift,
        gliderBasePos.z + Math.sin(elapsed * 0.68) * 0.08
      );
      gliderGroup.rotation.set(curPitch + surgeLift * 0.35, curYaw, curRoll + surgeRoll);

      // 3. Click lift halo
      if (surgeAge < 1.0) {
        const p = surgeAge / 1.0;
        const s = 1.9 + p * 3.1;
        liftHalo.scale.set(s, s, 1);
        haloMat.opacity = Math.sin(p * Math.PI) * 0.72;
      } else {
        haloMat.opacity = 0;
      }

      // 4. Wake airflow pebbles
      wakePebbles.forEach(({ mesh, spec, basePos }) => {
        mesh.position.set(
          basePos.x + Math.sin(elapsed * 0.9 + spec.phase) * 0.1,
          basePos.y + Math.cos(elapsed * 1.25 + spec.phase) * 0.11 + surgeLift * 0.35,
          basePos.z + Math.sin(elapsed * 0.7 + spec.phase) * 0.08
        );
        mesh.rotation.x = elapsed * 0.32 + spec.phase;
        mesh.rotation.y = elapsed * 0.41 + spec.phase;
      });

      // 5. Rising golden wind sparkles
      const boost = surgeAge < 1.0 ? 1.4 : 1.0;
      const posAttr = sparkGeo.attributes.position;
      const sizeAttr = sparkGeo.attributes.aSize;
      const alphaAttr = sparkGeo.attributes.aAlpha;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const m = sparkMeta[i];
        const t = (elapsed * m.speed + m.phase) % 1;
        const y = -0.95 + t * 2.85;
        const x = m.x + Math.sin(elapsed * 1.1 + i) * m.drift + t * 0.45;
        const z = m.z + Math.cos(elapsed * 0.85 + i * 1.2) * m.drift;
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
      <div className="rb-clay-stage rb-clay-stage--static" data-rb-clay-mode="first-principles-part-2">
        <img src={fallbackSrc} alt={alt} className="rb-clay-fallback-img" decoding="async" />
      </div>
    );
  }

  return <div ref={containerRef} className="rb-clay-stage" data-rb-clay-mode="first-principles-part-2" />;
};

export default FirstPrinciplesPart2ClayScene;
