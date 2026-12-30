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
   Game Theory Part 2 (Mastery) Diorama Blueprint
   Signals, Stakes, Auctions & Crowd Mirrors:
   - Sculpted Emerald-Teal Stepped Pedestal
   - Left: Coral Clay Auction Gavel & Cream Sounding Block (Winner's Curse)
   - Center: Glowing Butter-Gold Costly Signal Seal Medallion (Signalling)
   - Right: Terracotta Clay Boat Hull & Buoyant Flame Beacon (Burning the Boats)
   - Upper Center: Floating Concentric Sage & Peach Mirror Rings (Beauty Contest)
   ========================================================================== */

function createBoatHullGeometry() {
  const shape = new Shape();
  shape.moveTo(-0.56, 0.14);
  shape.quadraticCurveTo(-0.34, -0.22, 0, -0.22);
  shape.quadraticCurveTo(0.34, -0.22, 0.56, 0.14);
  shape.quadraticCurveTo(0.22, 0.04, 0, 0.04);
  shape.quadraticCurveTo(-0.22, 0.04, -0.56, 0.14);
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 4,
    curveSegments: 18
  });
  geo.translate(0, 0, -0.17);
  return sculptClayGeometry(geo, 0.011, 47.3);
}

function createFlameGeometry() {
  const shape = new Shape();
  shape.moveTo(0, -0.2);
  shape.bezierCurveTo(0.24, -0.18, 0.25, 0.08, 0, 0.34);
  shape.bezierCurveTo(-0.25, 0.08, -0.24, -0.18, 0, -0.2);
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 18
  });
  geo.translate(0, 0, -0.07);
  return sculptClayGeometry(geo, 0.01, 61.9);
}

const GameTheoryPart2ClayScene = ({
  fallbackSrc = './assets/sunlit-gt2-hero.jpg',
  alt = 'An emerald matte-clay dais holding a coral auction gavel, a glowing butter-gold signal seal, a terracotta boat with flame beacon, and floating pastel mirror rings',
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
    const lookTarget = new Vector3(0.06, 0.02, 0);
    camera.position.set(0.16, 1.62, 8.35);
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
    rimLight.position.set(4.8, 3.0, -3.5);
    scene.add(rimLight);

    const sealGlow = new PointLight(0xffe396, 1.05, 5.4, 1.5);
    sealGlow.position.set(0.25, 0.3, 0.7);
    scene.add(sealGlow);

    const { bumpMap, roughnessMap } = createClayTextures(92143);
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
      [0, 'rgba(62, 96, 80, 0.24)'],
      [0.54, 'rgba(84, 88, 76, 0.10)'],
      [0.86, 'rgba(92, 82, 68, 0.03)'],
      [1, 'rgba(92, 82, 68, 0)']
    ]);
    textures.push(contactTex);
    const contactGeo = new PlaneGeometry(5.6, 3.4);
    geometries.push(contactGeo);
    const contactMat = new MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false
    });
    materials.push(contactMat);
    const contactShadow = new Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0.06, -1.35, 0);
    scene.add(contactShadow);

    const rigGroup = new Group();
    scene.add(rigGroup);

    // ---- 1. Sculpted Emerald-Teal Stepped Pedestal ----
    const daisGeo = sculptClayGeometry(new RoundedBoxGeometry(3.82, 0.34, 1.88, 8, 0.13), 0.014, 16.4);
    geometries.push(daisGeo);
    const daisMat = makeMatteClayMaterial('#3FA87F', bumpMap, roughnessMap, materials, {
      roughness: 0.93,
      emissive: '#34D399',
      emissiveIntensity: 0.06
    });
    const daisMesh = new Mesh(daisGeo, daisMat);
    daisMesh.position.set(0.06, -1.04, 0);
    daisMesh.castShadow = true;
    daisMesh.receiveShadow = true;
    rigGroup.add(daisMesh);

    // Expanding click strike halo above dais
    const haloTex = createRadialGlowTexture([
      [0, 'rgba(255, 246, 196, 0)'],
      [0.58, 'rgba(255, 240, 172, 0)'],
      [0.78, 'rgba(255, 234, 152, 0.82)'],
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
    const strikeHalo = new Mesh(haloGeo, haloMat);
    strikeHalo.rotation.x = -Math.PI / 2;
    strikeHalo.position.set(-1.18, -0.84, 0.06);
    rigGroup.add(strikeHalo);

    // ---- 2. Left: Auction Sounding Block & Coral Clay Gavel (Winner's Curse) ----
    const auctionGroup = new Group();
    auctionGroup.position.set(-1.18, -0.87, 0.06);
    rigGroup.add(auctionGroup);

    const creamMat = makeMatteClayMaterial('#F3E9DC', bumpMap, roughnessMap, materials, {
      roughness: 0.94
    });
    const coralMat = makeMatteClayMaterial('#EA8768', bumpMap, roughnessMap, materials, {
      roughness: 0.92
    });

    const puckGeo = sculptClayGeometry(new CylinderGeometry(0.42, 0.46, 0.16, 28), 0.009, 23.1);
    geometries.push(puckGeo);
    const puckMesh = new Mesh(puckGeo, creamMat);
    puckMesh.position.y = 0.08;
    puckMesh.castShadow = true;
    puckMesh.receiveShadow = true;
    auctionGroup.add(puckMesh);

    const gavelPivot = new Group();
    gavelPivot.position.set(0.36, 0.44, 0);
    auctionGroup.add(gavelPivot);

    const handleGeo = sculptClayGeometry(new CylinderGeometry(0.068, 0.078, 0.86, 18), 0.007, 29.7);
    handleGeo.rotateZ(Math.PI / 2);
    const headGeo = sculptClayGeometry(new CylinderGeometry(0.21, 0.21, 0.56, 24), 0.011, 35.4);
    geometries.push(handleGeo, headGeo);

    const handleMesh = new Mesh(handleGeo, creamMat);
    handleMesh.position.set(-0.24, 0.2, 0);
    const headMesh = new Mesh(headGeo, coralMat);
    headMesh.position.set(-0.62, 0.2, 0);
    [handleMesh, headMesh].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      gavelPivot.add(m);
    });

    // ---- 3. Center: Glowing Butter-Gold Costly Signal Medallion (Signalling) ----
    const sealGroup = new Group();
    sealGroup.position.set(0.14, 0.04, 0.1);
    rigGroup.add(sealGroup);

    const goldMat = makeMatteClayMaterial('#F5CC66', bumpMap, roughnessMap, materials, {
      roughness: 0.9,
      emissive: '#F5B73B',
      emissiveIntensity: 0.13
    });
    const sealDiscGeo = sculptClayGeometry(new CylinderGeometry(0.54, 0.54, 0.16, 32), 0.012, 41.8);
    sealDiscGeo.rotateX(Math.PI / 2);
    const sealRimGeo = sculptClayGeometry(new TorusGeometry(0.42, 0.055, 14, 36), 0.008, 44.2);
    const sealCoreGeo = sculptClayGeometry(new SphereGeometry(0.17, 24, 18), 0.009, 49.5);
    geometries.push(sealDiscGeo, sealRimGeo, sealCoreGeo);

    const sealDisc = new Mesh(sealDiscGeo, goldMat);
    const sealRim = new Mesh(sealRimGeo, goldMat);
    sealRim.position.z = 0.07;
    const sealCore = new Mesh(sealCoreGeo, daisMat);
    sealCore.position.z = 0.08;
    [sealDisc, sealRim, sealCore].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      sealGroup.add(m);
    });

    // ---- 4. Right: Terracotta Clay Boat Hull & Buoyant Flame (Burning the Boats) ----
    const boatGroup = new Group();
    boatGroup.position.set(1.36, -0.58, 0.12);
    boatGroup.rotation.y = -0.18;
    rigGroup.add(boatGroup);

    const boatMat = makeMatteClayMaterial('#DF7A5A', bumpMap, roughnessMap, materials, {
      roughness: 0.93
    });
    const flameMat = makeMatteClayMaterial('#F7BC54', bumpMap, roughnessMap, materials, {
      roughness: 0.88,
      emissive: '#FF8A3D',
      emissiveIntensity: 0.22
    });

    const boatGeo = createBoatHullGeometry();
    const flameGeo = createFlameGeometry();
    geometries.push(boatGeo, flameGeo);

    const boatMesh = new Mesh(boatGeo, boatMat);
    boatMesh.castShadow = true;
    boatMesh.receiveShadow = true;
    boatGroup.add(boatMesh);

    const flameMesh = new Mesh(flameGeo, flameMat);
    flameMesh.position.set(0, 0.44, 0);
    flameMesh.castShadow = true;
    boatGroup.add(flameMesh);

    // ---- 5. Upper Floating Concentric Mirror Rings (Beauty Contest) ----
    const mirrorGroup = new Group();
    mirrorGroup.position.set(0.16, 1.18, -0.26);
    rigGroup.add(mirrorGroup);

    const outerMirrorGeo = sculptClayGeometry(new TorusGeometry(0.46, 0.072, 16, 40), 0.009, 73.1);
    const innerMirrorGeo = sculptClayGeometry(new TorusGeometry(0.24, 0.058, 16, 32), 0.008, 81.6);
    geometries.push(outerMirrorGeo, innerMirrorGeo);

    const sageMat = makeMatteClayMaterial('#C4DACB', bumpMap, roughnessMap, materials, {
      roughness: 0.93
    });
    const peachMat = makeMatteClayMaterial('#F6C3A4', bumpMap, roughnessMap, materials, {
      roughness: 0.93
    });

    const outerMirror = new Mesh(outerMirrorGeo, sageMat);
    const innerMirror = new Mesh(innerMirrorGeo, peachMat);
    outerMirror.castShadow = true;
    innerMirror.castShadow = true;
    mirrorGroup.add(outerMirror, innerMirror);

    // ---- 6. Rising Golden Sparkles ----
    const SPARK_COUNT = 22;
    const sparkPositions = new Float32Array(SPARK_COUNT * 3);
    const sparkSizes = new Float32Array(SPARK_COUNT);
    const sparkAlphas = new Float32Array(SPARK_COUNT);
    const sparkMeta = Array.from({ length: SPARK_COUNT }, (_, i) => ({
      x: -1.9 + ((i * 41) % 100) / 100 * 3.8,
      z: -0.8 + ((i * 27) % 100) / 100 * 1.6,
      speed: 0.2 + ((i * 17) % 10) * 0.018,
      phase: ((i * 53) % 100) / 100,
      size: 0.13 + ((i * 13) % 10) * 0.014,
      drift: 0.07 + ((i * 9) % 10) * 0.008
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

    // ---- Pointer Interactivity & Click Gavel Strike + Beacon Pulse ----
    const pointerNdc = new Vector2();
    let pointerActive = false;
    let curRigRotY = -0.08;
    let curRigRotX = 0;
    let strikeAge = 10;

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
      strikeAge = 0;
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
      strikeAge += dt;

      const k = 1 - Math.exp(-5.0 * dt);
      const targetY = pointerActive ? -0.08 + pointerNdc.x * 0.25 : -0.08 + Math.sin(elapsed * 0.44) * 0.07;
      const targetX = pointerActive ? -pointerNdc.y * 0.11 : Math.cos(elapsed * 0.36) * 0.03;
      curRigRotY += (targetY - curRigRotY) * k;
      curRigRotX += (targetX - curRigRotX) * k;
      rigGroup.rotation.set(curRigRotX, curRigRotY, 0);

      // Gavel gentle anticipation + clean click strike (stopping cleanly above puck)
      const strikeSwing =
        strikeAge < 0.72 ? Math.sin((strikeAge / 0.72) * Math.PI) * 0.36 : 0;
      gavelPivot.rotation.z = -0.34 + Math.sin(elapsed * 1.2) * 0.08 + strikeSwing;

      // Golden signal seal slow hover & dignified turn
      const sealLift = strikeAge < 1.1 ? Math.sin((strikeAge / 1.1) * Math.PI) * 0.14 : 0;
      sealGroup.position.y = 0.04 + Math.sin(elapsed * 1.35) * 0.07 + sealLift;
      sealGroup.rotation.y = Math.sin(elapsed * 0.75) * 0.36;

      // Boat gentle rock + flame buoyancy
      boatGroup.rotation.z = Math.sin(elapsed * 1.1) * 0.06;
      flameMesh.position.y = 0.44 + Math.sin(elapsed * 2.4) * 0.055 + sealLift * 0.5;
      const flameScale = 1 + Math.sin(elapsed * 3.1) * 0.07 + sealLift * 0.8;
      flameMesh.scale.set(flameScale, flameScale * 1.04, flameScale);

      // Concentric Beauty Contest mirror rings
      mirrorGroup.position.y = 1.18 + Math.cos(elapsed * 1.15) * 0.065;
      outerMirror.rotation.y = elapsed * 0.42;
      innerMirror.rotation.y = -elapsed * 0.68;
      innerMirror.rotation.x = Math.sin(elapsed * 0.9) * 0.24;

      if (strikeAge < 0.95) {
        const p = strikeAge / 0.95;
        const s = 0.9 + p * 2.1;
        strikeHalo.scale.set(s, s, 1);
        haloMat.opacity = Math.sin(p * Math.PI) * 0.68;
      } else {
        haloMat.opacity = 0;
      }

      // Golden sparkles
      const boost = strikeAge < 0.95 ? 1.35 : 1.0;
      const posAttr = sparkGeo.attributes.position;
      const sizeAttr = sparkGeo.attributes.aSize;
      const alphaAttr = sparkGeo.attributes.aAlpha;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const m = sparkMeta[i];
        const t = (elapsed * m.speed + m.phase) % 1;
        const y = -0.85 + t * 2.65;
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
      <div className="rb-clay-stage rb-clay-stage--static" data-rb-clay-mode="game-theory-part-2">
        <img src={fallbackSrc} alt={alt} className="rb-clay-fallback-img" decoding="async" />
      </div>
    );
  }

  return <div ref={containerRef} className="rb-clay-stage" data-rb-clay-mode="game-theory-part-2" />;
};

export default GameTheoryPart2ClayScene;
