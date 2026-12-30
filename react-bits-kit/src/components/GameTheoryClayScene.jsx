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
   Game Theory Part 1 Diorama Blueprint
   Strategy Board, Facing Pawns & Growing Shared Pie:
   - Sculpted Cream & Sage Matte-Clay 4x3 Strategy Board Plinth
   - Coral-Salmon Strategy Pawn (Left) & Emerald-Teal Strategy Pawn (Right)
   - Floating Glowing Butter-Gold Segmented Pie Expanding Between Them
     (Grow the Pie / Positive-Sum Cooperation) + Rising Golden Sparkles
   ========================================================================== */

const PIE_WEDGES = [
  { start: 0.08, end: (Math.PI * 2) / 3 - 0.08, color: '#F5CC66', seed: 14.2 },
  { start: (Math.PI * 2) / 3 + 0.08, end: (Math.PI * 4) / 3 - 0.08, color: '#F7D782', seed: 28.6 },
  { start: (Math.PI * 4) / 3 + 0.08, end: Math.PI * 2 - 0.08, color: '#EEBC4E', seed: 42.1 }
];

function createPieWedgeGeometry(startAngle, endAngle, seed) {
  const shape = new Shape();
  const r = 0.52;
  shape.moveTo(0, 0);
  shape.absarc(0, 0, r, startAngle, endAngle, false);
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.024,
    bevelSegments: 4,
    curveSegments: 20
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -0.07, 0);
  return sculptClayGeometry(geo, 0.01, seed);
}

function buildClayPawn(color, seed, bumpMap, roughnessMap, geometries, materials) {
  const group = new Group();
  const mat = makeMatteClayMaterial(color, bumpMap, roughnessMap, materials, {
    roughness: 0.92
  });

  // Base foot seated flush at y = 0..0.18
  const baseGeo = sculptClayGeometry(new CylinderGeometry(0.34, 0.4, 0.18, 28), 0.011, seed + 1.1);
  // Tapered torso y = 0.16..0.78
  const bodyGeo = sculptClayGeometry(new CylinderGeometry(0.18, 0.31, 0.64, 28), 0.013, seed + 2.3);
  // Collar ring around neck
  const collarGeo = sculptClayGeometry(new TorusGeometry(0.21, 0.055, 14, 32), 0.008, seed + 3.7);
  collarGeo.rotateX(Math.PI / 2);
  // Rounded head sphere
  const headGeo = sculptClayGeometry(new SphereGeometry(0.28, 28, 22), 0.013, seed + 5.1);

  geometries.push(baseGeo, bodyGeo, collarGeo, headGeo);

  const baseMesh = new Mesh(baseGeo, mat);
  baseMesh.position.y = 0.09;
  const bodyMesh = new Mesh(bodyGeo, mat);
  bodyMesh.position.y = 0.46;
  const collarMesh = new Mesh(collarGeo, mat);
  collarMesh.position.y = 0.78;
  const headMesh = new Mesh(headGeo, mat);
  headMesh.position.y = 1.05;

  [baseMesh, bodyMesh, collarMesh, headMesh].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  });

  return group;
}

const GameTheoryClayScene = ({
  fallbackSrc = './assets/sunlit-gt-hero.jpg',
  alt = 'A sculpted matte-clay strategy board with a coral pawn and emerald pawn facing each other across a floating butter-gold segmented pie',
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
    const lookTarget = new Vector3(0, -0.04, 0);
    camera.position.set(0.16, 2.25, 7.65);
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

    const pieGlow = new PointLight(0xffe194, 1.1, 5.2, 1.5);
    pieGlow.position.set(0, 0.72, 0.45);
    scene.add(pieGlow);

    const { bumpMap, roughnessMap } = createClayTextures(51427);
    textures.push(bumpMap, roughnessMap);

    // ---- Grounded Studio Shadow Floor ----
    const floorGeo = new PlaneGeometry(16, 16);
    geometries.push(floorGeo);
    const floorMat = new ShadowMaterial({ color: 0x7a5c44, opacity: 0.14 });
    materials.push(floorMat);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.32;
    floor.receiveShadow = true;
    scene.add(floor);

    const contactTex = createRadialGlowTexture([
      [0, 'rgba(62, 96, 80, 0.22)'],
      [0.54, 'rgba(84, 88, 76, 0.10)'],
      [0.86, 'rgba(92, 82, 68, 0.03)'],
      [1, 'rgba(92, 82, 68, 0)']
    ]);
    textures.push(contactTex);
    const contactGeo = new PlaneGeometry(5.6, 3.8);
    geometries.push(contactGeo);
    const contactMat = new MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false
    });
    materials.push(contactMat);
    const contactShadow = new Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -1.31, 0);
    scene.add(contactShadow);

    const rigGroup = new Group();
    scene.add(rigGroup);

    // ---- 1. Matte-Clay Strategy Board Plinth ----
    const boardGroup = new Group();
    boardGroup.position.set(0, -0.76, 0);
    rigGroup.add(boardGroup);

    const plinthGeo = sculptClayGeometry(new RoundedBoxGeometry(3.48, 0.28, 2.48, 8, 0.11), 0.013, 12.7);
    geometries.push(plinthGeo);
    const plinthMat = makeMatteClayMaterial('#EDE2D3', bumpMap, roughnessMap, materials, {
      roughness: 0.95
    });
    const plinthMesh = new Mesh(plinthGeo, plinthMat);
    plinthMesh.castShadow = true;
    plinthMesh.receiveShadow = true;
    boardGroup.add(plinthMesh);

    const sageTileMat = makeMatteClayMaterial('#BBD6C3', bumpMap, roughnessMap, materials, {
      roughness: 0.94
    });
    const creamTileMat = makeMatteClayMaterial('#F7F0E5', bumpMap, roughnessMap, materials, {
      roughness: 0.95
    });

    const cols = 4;
    const rows = 3;
    const tileW = 0.74;
    const tileD = 0.68;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tGeo = sculptClayGeometry(
          new RoundedBoxGeometry(tileW - 0.05, 0.07, tileD - 0.05, 4, 0.025),
          0.005,
          20 + r * 7 + c * 3
        );
        geometries.push(tGeo);
        const isSage = (r + c) % 2 === 0;
        const tile = new Mesh(tGeo, isSage ? sageTileMat : creamTileMat);
        tile.position.set(
          (c - (cols - 1) / 2) * tileW,
          0.165,
          (r - (rows - 1) / 2) * tileD
        );
        tile.castShadow = true;
        tile.receiveShadow = true;
        boardGroup.add(tile);
      }
    }

    // Expanding cooperation halo on the center of the board
    const haloTex = createRadialGlowTexture([
      [0, 'rgba(255, 246, 196, 0)'],
      [0.58, 'rgba(255, 240, 172, 0)'],
      [0.78, 'rgba(255, 234, 152, 0.82)'],
      [0.90, 'rgba(84, 214, 158, 0.48)'],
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
    const coopHalo = new Mesh(haloGeo, haloMat);
    coopHalo.rotation.x = -Math.PI / 2;
    coopHalo.position.set(0, 0.22, 0);
    boardGroup.add(coopHalo);

    // ---- 2. Coral & Emerald Clay Pawns Seated Flush on Board ----
    const coralPawn = buildClayPawn('#EA8768', 31.2, bumpMap, roughnessMap, geometries, materials);
    coralPawn.position.set(-1.12, 0.2, 0.28);
    boardGroup.add(coralPawn);

    const emeraldPawn = buildClayPawn('#3FA87F', 64.8, bumpMap, roughnessMap, geometries, materials);
    emeraldPawn.position.set(1.12, 0.2, -0.28);
    boardGroup.add(emeraldPawn);

    // ---- 3. Floating Glowing Butter-Gold Segmented Pie (Grow the Pie) ----
    const pieGroup = new Group();
    pieGroup.position.set(0, 1.04, 0);
    pieGroup.rotation.x = 0.28;
    boardGroup.add(pieGroup);

    const pieMeshes = PIE_WEDGES.map((spec) => {
      const geo = createPieWedgeGeometry(spec.start, spec.end, spec.seed);
      geometries.push(geo);
      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        roughness: 0.9,
        emissive: '#F5B73B',
        emissiveIntensity: 0.14
      });
      const mesh = new Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mid = (spec.start + spec.end) / 2;
      const dir = new Vector2(Math.cos(mid), -Math.sin(mid));
      pieGroup.add(mesh);
      return { mesh, dir };
    });

    // ---- 4. Rising Golden Sparkles ----
    const SPARK_COUNT = 20;
    const sparkPositions = new Float32Array(SPARK_COUNT * 3);
    const sparkSizes = new Float32Array(SPARK_COUNT);
    const sparkAlphas = new Float32Array(SPARK_COUNT);
    const sparkMeta = Array.from({ length: SPARK_COUNT }, (_, i) => ({
      x: -1.6 + ((i * 43) % 100) / 100 * 3.2,
      z: -0.9 + ((i * 29) % 100) / 100 * 1.8,
      speed: 0.2 + ((i * 17) % 10) * 0.018,
      phase: ((i * 59) % 100) / 100,
      size: 0.13 + ((i * 11) % 10) * 0.014,
      drift: 0.07 + ((i * 7) % 10) * 0.008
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

    // ---- Pointer Interactivity & Click Cooperation Pulse ----
    const pointerNdc = new Vector2();
    let pointerActive = false;
    let curRigRotY = -0.14;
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
      const targetY = pointerActive ? -0.14 + pointerNdc.x * 0.28 : -0.14 + Math.sin(elapsed * 0.45) * 0.09;
      const targetX = pointerActive ? -pointerNdc.y * 0.12 : Math.cos(elapsed * 0.38) * 0.03;
      curRigRotY += (targetY - curRigRotY) * k;
      curRigRotX += (targetX - curRigRotX) * k;
      rigGroup.rotation.set(curRigRotX, curRigRotY, 0);

      // Gentle board hover
      boardGroup.position.y = -0.76 + Math.sin(elapsed * 1.05) * 0.04;

      // Subtle pawn hop during cooperation pulse
      const hopA = pulseAge < 0.8 ? Math.sin((pulseAge / 0.8) * Math.PI) * 0.24 : 0;
      const hopB =
        pulseAge > 0.12 && pulseAge < 0.92 ? Math.sin(((pulseAge - 0.12) / 0.8) * Math.PI) * 0.24 : 0;
      coralPawn.position.y = 0.2 + hopA;
      emeraldPawn.position.y = 0.2 + hopB;

      // Floating pie gentle spin + grow-the-pie expansion on hover/click
      const piePulse = pulseAge < 1.15 ? Math.sin((pulseAge / 1.15) * Math.PI) * 0.14 : 0;
      pieGroup.position.y = 1.04 + Math.sin(elapsed * 1.45) * 0.075 + piePulse * 0.45;
      pieGroup.rotation.y = elapsed * 0.52;
      const spread = 0.055 + Math.sin(elapsed * 1.6) * 0.02 + piePulse;
      const pieScale = 1 + piePulse * 0.55;
      pieGroup.scale.setScalar(pieScale);
      pieMeshes.forEach(({ mesh, dir }) => {
        mesh.position.set(dir.x * spread, 0, dir.y * spread);
      });

      if (pulseAge < 1.05) {
        const p = pulseAge / 1.05;
        const s = 1.1 + p * 2.4;
        coopHalo.scale.set(s, s, 1);
        haloMat.opacity = Math.sin(p * Math.PI) * 0.65;
      } else {
        haloMat.opacity = 0;
      }

      // Golden sparkles
      const boost = pulseAge < 1.0 ? 1.35 : 1.0;
      const posAttr = sparkGeo.attributes.position;
      const sizeAttr = sparkGeo.attributes.aSize;
      const alphaAttr = sparkGeo.attributes.aAlpha;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const m = sparkMeta[i];
        const t = (elapsed * m.speed + m.phase) % 1;
        const y = -0.65 + t * 2.45;
        const x = m.x + Math.sin(elapsed * 1.0 + i) * m.drift;
        const z = m.z + Math.cos(elapsed * 0.85 + i * 1.1) * m.drift;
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
      <div className="rb-clay-stage rb-clay-stage--static" data-rb-clay-mode="game-theory">
        <img src={fallbackSrc} alt={alt} className="rb-clay-fallback-img" decoding="async" />
      </div>
    );
  }

  return <div ref={containerRef} className="rb-clay-stage" data-rb-clay-mode="game-theory" />;
};

export default GameTheoryClayScene;
