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
  PlaneGeometry,
  PointLight,
  Points,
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
   Systems Thinking Part 2 Diorama Blueprint
   Meadows Leverage Fulcrum & Ascending Ladder:
   - Sculpted Emerald-Teal Triangular Clay Fulcrum
   - Floating Warm Sage-Cream Balance Beam (cursor-responsive tilt)
   - Single Small Glowing Butter-Gold Leverage Orb on Long Left Arm
     Effortlessly Lifting a Coral/Peach Stack of Clay Blocks on Short Right Arm
   - 4 Ascending Pastel Clay Stepping Spheres + Golden Sparkles
   ========================================================================== */

const ARC_SPHERES = [
  { color: '#EC8A6B', pos: [-0.26, 0.42, 0.14], r: 0.18, phase: 0.0, seed: 13.2 },
  { color: '#F5B595', pos: [-0.02, 0.94, 0.06], r: 0.19, phase: 1.1, seed: 27.4 },
  { color: '#C6DACB', pos: [0.34, 1.44, -0.04], r: 0.2, phase: 2.2, seed: 41.8 },
  { color: '#F5CF6E', pos: [1.02, 1.88, -0.1], r: 0.21, phase: 3.3, seed: 56.1 }
];

const STACK_LAYERS = [
  { y: 0.24, w: 0.78, h: 0.24, d: 0.54, color: '#EA8869', seed: 18.1 },
  { y: 0.50, w: 0.76, h: 0.24, d: 0.52, color: '#F4AE8F', seed: 29.4 },
  { y: 0.76, w: 0.78, h: 0.24, d: 0.54, color: '#EC9071', seed: 42.7 },
  { y: 1.02, w: 0.74, h: 0.24, d: 0.50, color: '#F5B698', seed: 55.2 },
  { y: 1.28, w: 0.76, h: 0.24, d: 0.52, color: '#E88364', seed: 68.9 }
];

function createFulcrumGeometry() {
  const shape = new Shape();
  shape.moveTo(-0.62, 0);
  shape.quadraticCurveTo(-0.66, 0.14, -0.12, 0.92);
  shape.quadraticCurveTo(0, 1.06, 0.12, 0.92);
  shape.quadraticCurveTo(0.66, 0.14, 0.62, 0);
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 6,
    curveSegments: 20
  });
  geo.translate(0, 0, -0.31);
  return sculptClayGeometry(geo, 0.02, 7.7);
}

const SystemsPart2ClayScene = ({
  fallbackSrc = './assets/sunlit-sys2-hero.jpg',
  alt = 'A matte-clay emerald triangular fulcrum supporting a sage balance beam where one butter-gold leverage sphere lifts a tall stack of coral clay blocks beside four ascending pastel stepping spheres',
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
    const lookTarget = new Vector3(0.08, 0.28, 0);
    camera.position.set(0.22, 1.56, 8.75);
    camera.lookAt(lookTarget);

    // ---- Matching Sunlit Studio Lighting Rig ----
    const hemiLight = new HemisphereLight(0xfffdf8, 0xe8cbb4, 1.44);
    scene.add(hemiLight);

    const keyLight = new DirectionalLight(0xfff8ec, 1.52);
    keyLight.position.set(-4.5, 7.2, 5.4);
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

    const leverGlow = new PointLight(0xffe49a, 1.05, 5.2, 1.5);
    leverGlow.position.set(-1.55, 0.45, 0.5);
    scene.add(leverGlow);

    const { bumpMap, roughnessMap } = createClayTextures(83917);
    textures.push(bumpMap, roughnessMap);

    // ---- Grounded Studio Shadow Floor ----
    const floorGeo = new PlaneGeometry(16, 16);
    geometries.push(floorGeo);
    const floorMat = new ShadowMaterial({ color: 0x7a5c44, opacity: 0.14 });
    materials.push(floorMat);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.42;
    floor.receiveShadow = true;
    scene.add(floor);

    const contactTex = createRadialGlowTexture([
      [0, 'rgba(62, 96, 80, 0.24)'],
      [0.52, 'rgba(84, 88, 76, 0.10)'],
      [0.85, 'rgba(92, 82, 68, 0.03)'],
      [1, 'rgba(92, 82, 68, 0)']
    ]);
    textures.push(contactTex);
    const contactGeo = new PlaneGeometry(5.2, 3.2);
    geometries.push(contactGeo);
    const contactMat = new MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false
    });
    materials.push(contactMat);
    const contactShadow = new Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0.05, -1.41, 0);
    scene.add(contactShadow);

    const rigGroup = new Group();
    scene.add(rigGroup);

    // ---- 1. Sculpted Emerald-Teal Triangular Fulcrum ----
    const fulcrumGeo = createFulcrumGeometry();
    geometries.push(fulcrumGeo);
    const fulcrumMat = makeMatteClayMaterial('#3FA87F', bumpMap, roughnessMap, materials, {
      roughness: 0.93,
      emissive: '#34D399',
      emissiveIntensity: 0.07
    });
    const fulcrumMesh = new Mesh(fulcrumGeo, fulcrumMat);
    fulcrumMesh.position.set(0.08, -1.36, 0);
    fulcrumMesh.castShadow = true;
    fulcrumMesh.receiveShadow = true;
    rigGroup.add(fulcrumMesh);

    // Subtle click leverage halo around fulcrum apex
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
    const liftHalo = new Mesh(haloGeo, haloMat);
    liftHalo.rotation.x = -Math.PI / 2;
    liftHalo.position.set(0.08, -0.34, 0);
    rigGroup.add(liftHalo);

    // ---- 2. Pivoting Sage-Cream Balance Beam ----
    const beamPivot = new Group();
    beamPivot.position.set(0.08, -0.32, 0);
    rigGroup.add(beamPivot);

    const beamGeo = sculptClayGeometry(new RoundedBoxGeometry(3.92, 0.2, 0.56, 8, 0.085), 0.014, 21.6);
    geometries.push(beamGeo);
    const beamMat = makeMatteClayMaterial('#DEE4D7', bumpMap, roughnessMap, materials, {
      roughness: 0.95
    });
    const beamMesh = new Mesh(beamGeo, beamMat);
    beamMesh.position.set(-0.22, 0.06, 0);
    beamMesh.castShadow = true;
    beamMesh.receiveShadow = true;
    beamPivot.add(beamMesh);

    // Single small glowing butter-gold leverage orb on the long left arm
    const leverOrbGeo = sculptClayGeometry(new SphereGeometry(0.32, 28, 22), 0.016, 39.4);
    geometries.push(leverOrbGeo);
    const leverOrbMat = makeMatteClayMaterial('#F5CB64', bumpMap, roughnessMap, materials, {
      roughness: 0.9,
      emissive: '#F5B73B',
      emissiveIntensity: 0.14
    });
    const leverOrb = new Mesh(leverOrbGeo, leverOrbMat);
    leverOrb.position.set(-1.68, 0.48, 0.02);
    leverOrb.castShadow = true;
    leverOrb.receiveShadow = true;
    beamPivot.add(leverOrb);

    // Coral & peach stack of clay blocks seated flush on top of the short right arm
    const stackGroup = new Group();
    stackGroup.position.set(1.22, 0.04, 0);
    beamPivot.add(stackGroup);

    const stackBlocks = STACK_LAYERS.map((spec) => {
      const geo = sculptClayGeometry(new RoundedBoxGeometry(spec.w, spec.h, spec.d, 6, 0.075), 0.012, spec.seed);
      geometries.push(geo);
      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        roughness: 0.93
      });
      const mesh = new Mesh(geo, mat);
      mesh.position.set(0, spec.y, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      stackGroup.add(mesh);
      return { mesh, spec };
    });

    // ---- 3. Four Ascending Pastel Stepping Spheres (Leverage Ladder) ----
    const arcSpheres = ARC_SPHERES.map((spec) => {
      const geo = sculptClayGeometry(new SphereGeometry(spec.r, 24, 18), 0.013, spec.seed);
      geometries.push(geo);
      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        roughness: 0.93
      });
      const mesh = new Mesh(geo, mat);
      const basePos = new Vector3(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.position.copy(basePos);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      rigGroup.add(mesh);
      return { mesh, spec, basePos };
    });

    // ---- 4. Rising Golden Sparkles ----
    const SPARK_COUNT = 22;
    const sparkPositions = new Float32Array(SPARK_COUNT * 3);
    const sparkSizes = new Float32Array(SPARK_COUNT);
    const sparkAlphas = new Float32Array(SPARK_COUNT);
    const sparkMeta = Array.from({ length: SPARK_COUNT }, (_, i) => ({
      x: -1.8 + ((i * 41) % 100) / 100 * 3.8,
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

    // ---- Pointer Interactivity & Click Leverage Surge ----
    const pointerNdc = new Vector2();
    let pointerActive = false;
    let curBeamTilt = -0.14;
    let curRigRotY = -0.12;
    let surgeAge = 10;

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

      const surgeLift = surgeAge < 1.15 ? Math.sin((surgeAge / 1.15) * Math.PI) : 0;

      const k = 1 - Math.exp(-5.2 * dt);
      const baseTilt = -0.14 + Math.sin(elapsed * 0.95) * 0.05;
      const rawTilt = baseTilt + (pointerActive ? -pointerNdc.x * 0.10 : 0) + surgeLift * 0.22;
      const targetTilt = Math.max(-0.24, Math.min(0.16, rawTilt));
      const targetRotY = -0.12 + (pointerActive ? pointerNdc.x * 0.24 : Math.sin(elapsed * 0.45) * 0.07);

      curBeamTilt += (targetTilt - curBeamTilt) * k;
      curRigRotY += (targetRotY - curRigRotY) * k;

      rigGroup.rotation.y = curRigRotY;
      beamPivot.rotation.z = curBeamTilt;

      // Subtle bounce on the small golden leverage sphere (resting flush at y=0.48)
      leverOrb.position.y = 0.48 + Math.abs(Math.sin(elapsed * 1.4)) * 0.045 - surgeLift * 0.015;
      leverOrb.rotation.y = elapsed * 0.55;

      // Stack micro-breathing on the lifted right side
      stackBlocks.forEach(({ mesh, spec }, idx) => {
        const liftSep = surgeLift * idx * 0.032;
        mesh.position.y = spec.y + liftSep;
      });

      // Ascending leverage spheres float gently in sequence
      arcSpheres.forEach(({ mesh, spec, basePos }, idx) => {
        const wave =
          surgeAge > idx * 0.1 && surgeAge < idx * 0.1 + 0.65
            ? Math.sin(((surgeAge - idx * 0.1) / 0.65) * Math.PI) * 0.15
            : 0;
        mesh.position.set(
          basePos.x + Math.sin(elapsed * 0.8 + spec.phase) * 0.06,
          basePos.y + Math.cos(elapsed * 1.2 + spec.phase) * 0.08 + wave,
          basePos.z + Math.sin(elapsed * 0.65 + spec.phase) * 0.05
        );
      });

      // Click leverage halo
      if (surgeAge < 1.05) {
        const p = surgeAge / 1.05;
        const s = 1.6 + p * 3.2;
        liftHalo.scale.set(s, s, 1);
        haloMat.opacity = Math.sin(p * Math.PI) * 0.7;
      } else {
        haloMat.opacity = 0;
      }

      // Golden sparkles
      const boost = surgeAge < 1.0 ? 1.4 : 1.0;
      const posAttr = sparkGeo.attributes.position;
      const sizeAttr = sparkGeo.attributes.aSize;
      const alphaAttr = sparkGeo.attributes.aAlpha;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const m = sparkMeta[i];
        const t = (elapsed * m.speed + m.phase) % 1;
        const y = -0.8 + t * 2.55;
        const x = m.x + Math.sin(elapsed * 1.0 + i) * m.drift;
        const z = m.z + Math.cos(elapsed * 0.8 + i * 1.2) * m.drift;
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
      <div className="rb-clay-stage rb-clay-stage--static" data-rb-clay-mode="systems-thinking-part-2">
        <img src={fallbackSrc} alt={alt} className="rb-clay-fallback-img" decoding="async" />
      </div>
    );
  }

  return <div ref={containerRef} className="rb-clay-stage" data-rb-clay-mode="systems-thinking-part-2" />;
};

export default SystemsPart2ClayScene;
