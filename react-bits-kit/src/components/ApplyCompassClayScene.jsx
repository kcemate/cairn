import React, { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  LatheGeometry,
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
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three';
import {
  SPARK_FRAGMENT,
  SPARK_VERTEX,
  createClayTextures,
  createRadialGlowTexture,
  makeMatteClayMaterial,
  sculptClayGeometry
} from './clayUtils.js';

/* ==========================================================================
   Apply Compass & Three Stepping Stones Blueprint
   Matches sunlit-apply.jpg: cream clay compass + sage bezel + coral needle
   + three floating organic clay pebbles (sage, cream, apricot-tangerine)
   ========================================================================== */

const PEBBLE_SPECS = [
  {
    color: '#8FB295', // Soft sage-emerald clay (top stone)
    pos: [1.34, -0.02, -0.78],
    scale: [0.54, 0.21, 0.41],
    rotY: -0.22,
    phase: 0.35,
    bobAmp: 0.085,
    seed: 11.4
  },
  {
    color: '#F3E9DA', // Warm cream clay (middle stone)
    pos: [1.62, 0.02, 0.14],
    scale: [0.57, 0.22, 0.43],
    rotY: 0.16,
    phase: 1.85,
    bobAmp: 0.095,
    seed: 23.7
  },
  {
    color: '#F3A86B', // Warm apricot-tangerine clay (bottom stone)
    pos: [1.06, 0.05, 1.02],
    scale: [0.60, 0.23, 0.45],
    rotY: -0.14,
    phase: 3.35,
    bobAmp: 0.09,
    seed: 37.2
  }
];

function createCompassDishGeometry() {
  // Smooth lathe profile: rounded bottom, plump cream wall, concave recessed dish floor
  const pts = [
    new Vector2(0.0, -0.26),
    new Vector2(0.92, -0.26),
    new Vector2(1.12, -0.20),
    new Vector2(1.22, -0.06),
    new Vector2(1.24, 0.14),
    new Vector2(1.20, 0.26),
    new Vector2(1.08, 0.31),
    new Vector2(0.97, 0.27),
    new Vector2(0.93, 0.08),
    new Vector2(0.84, 0.01),
    new Vector2(0.45, -0.02),
    new Vector2(0.0, -0.03)
  ];
  const geo = new LatheGeometry(pts, 56);
  return sculptClayGeometry(geo, 0.015, 7.1);
}

function createNeedleGeometry() {
  const shape = new Shape();
  const len = 0.68;
  const waist = 0.155;
  shape.moveTo(0, len);
  shape.quadraticCurveTo(waist * 0.65, len * 0.36, waist, 0);
  shape.quadraticCurveTo(waist * 0.65, -len * 0.36, 0, -len);
  shape.quadraticCurveTo(-waist * 0.65, -len * 0.36, -waist, 0);
  shape.quadraticCurveTo(-waist * 0.65, len * 0.36, 0, len);

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.034,
    bevelSize: 0.028,
    bevelSegments: 5,
    curveSegments: 16
  });
  geo.center();
  // Lay flat on XZ plane so Y rotation spins the needle around the dish center
  geo.rotateX(-Math.PI / 2);
  return sculptClayGeometry(geo, 0.004, 15.3);
}

/* ==========================================================================
   ApplyCompassClayScene React Component
   ========================================================================== */

const ApplyCompassClayScene = ({
  fallbackSrc = './assets/sunlit-apply.jpg',
  alt = 'A floating handmade matte clay compass with a coral needle resting beside three warm clay stepping stones',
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
    const camera = new PerspectiveCamera(33, 1, 0.1, 40);
    const lookTarget = new Vector3(0.28, -0.06, 0.08);
    camera.position.set(0.28, 5.25, 5.65);
    camera.lookAt(lookTarget);

    // ---- Sunlit Studio Lighting Rig ----
    const hemiLight = new HemisphereLight(0xfffdf8, 0xe8cfb8, 1.44);
    scene.add(hemiLight);

    const keyLight = new DirectionalLight(0xfff9ee, 1.48);
    keyLight.position.set(-3.6, 6.8, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.5;
    keyLight.shadow.camera.far = 18;
    const d = 3.8;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.radius = 5;
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0xffe9cf, 0.52);
    rimLight.position.set(4.5, 3.2, -3.4);
    scene.add(rimLight);

    const dishWarmLight = new PointLight(0xffebc2, 0.65, 4.5, 1.6);
    dishWarmLight.position.set(-0.55, 0.9, 0.15);
    scene.add(dishWarmLight);

    // ---- Shared Procedural Matte-Clay Textures ----
    const { bumpMap, roughnessMap } = createClayTextures(83911);
    textures.push(bumpMap, roughnessMap);

    // ---- Soft Grounded Floor Shadow Receiver ----
    const floorGeo = new PlaneGeometry(14, 14);
    geometries.push(floorGeo);
    const floorMat = new ShadowMaterial({ color: 0x7a5c44, opacity: 0.14 });
    materials.push(floorMat);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.66;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowTex = createRadialGlowTexture([
      [0, 'rgba(92, 66, 44, 0.22)'],
      [0.52, 'rgba(92, 66, 44, 0.10)'],
      [0.85, 'rgba(92, 66, 44, 0.03)'],
      [1, 'rgba(92, 66, 44, 0)']
    ]);
    textures.push(shadowTex);

    const makeContactShadow = (w, h, x, z) => {
      const geo = new PlaneGeometry(w, h);
      geometries.push(geo);
      const mat = new MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.85
      });
      materials.push(mat);
      const mesh = new Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, -0.65, z);
      scene.add(mesh);
      return mesh;
    };

    const compassShadow = makeContactShadow(2.75, 2.75, -0.52, -0.02);

    // ---- 1. Floating Matte-Clay Compass Assembly ----
    const compassGroup = new Group();
    const compassBasePos = new Vector3(-0.52, 0.02, -0.02);
    compassGroup.position.copy(compassBasePos);
    scene.add(compassGroup);

    // Cream clay dish body
    const dishGeo = createCompassDishGeometry();
    geometries.push(dishGeo);
    const dishMat = makeMatteClayMaterial('#EFE3D0', bumpMap, roughnessMap, materials, {
      roughness: 0.94,
      bumpScale: 0.02
    });
    const dishMesh = new Mesh(dishGeo, dishMat);
    dishMesh.castShadow = true;
    dishMesh.receiveShadow = true;
    compassGroup.add(dishMesh);

    // Sage-emerald clay bezel ring on rim
    const bezelGeo = new TorusGeometry(1.07, 0.115, 24, 64);
    bezelGeo.rotateX(Math.PI / 2);
    sculptClayGeometry(bezelGeo, 0.011, 19.8);
    geometries.push(bezelGeo);
    const bezelMat = makeMatteClayMaterial('#8BAE92', bumpMap, roughnessMap, materials, {
      roughness: 0.92,
      emissive: '#34D399',
      emissiveIntensity: 0.03
    });
    const bezelMesh = new Mesh(bezelGeo, bezelMat);
    bezelMesh.position.y = 0.285;
    bezelMesh.castShadow = true;
    bezelMesh.receiveShadow = true;
    compassGroup.add(bezelMesh);

    // Coral-orange clay needle pivot group
    const needlePivot = new Group();
    needlePivot.position.y = 0.085;
    compassGroup.add(needlePivot);

    const needleGeo = createNeedleGeometry();
    geometries.push(needleGeo);
    const coralMat = makeMatteClayMaterial('#F28360', bumpMap, roughnessMap, materials, {
      roughness: 0.90,
      emissive: '#FF7A30',
      emissiveIntensity: 0.04
    });
    const needleMesh = new Mesh(needleGeo, coralMat);
    needleMesh.castShadow = true;
    needleMesh.receiveShadow = true;
    needlePivot.add(needleMesh);

    // Plump coral center cap button
    const capGeo = new SphereGeometry(0.145, 24, 18);
    capGeo.scale(1, 0.56, 1);
    sculptClayGeometry(capGeo, 0.005, 31.2);
    geometries.push(capGeo);
    const capMesh = new Mesh(capGeo, coralMat);
    capMesh.position.y = 0.055;
    capMesh.castShadow = true;
    capMesh.receiveShadow = true;
    needlePivot.add(capMesh);

    // Subtle warm inner halo around the compass rim during click spin
    const haloTex = createRadialGlowTexture([
      [0, 'rgba(255, 244, 196, 0)'],
      [0.62, 'rgba(255, 236, 160, 0)'],
      [0.80, 'rgba(255, 224, 130, 0.72)'],
      [0.92, 'rgba(122, 204, 152, 0.34)'],
      [1, 'rgba(122, 204, 152, 0)']
    ]);
    textures.push(haloTex);
    const haloGeo = new PlaneGeometry(1, 1);
    geometries.push(haloGeo);
    const haloMat = new MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      opacity: 0
    });
    materials.push(haloMat);
    const spinHalo = new Mesh(haloGeo, haloMat);
    spinHalo.rotation.x = -Math.PI / 2;
    spinHalo.position.set(compassBasePos.x, -0.58, compassBasePos.z);
    scene.add(spinHalo);

    // ---- 2. Three Floating Organic Clay Stepping-Stone Pebbles ----
    const pebbles = PEBBLE_SPECS.map((spec, idx) => {
      const geo = new SphereGeometry(1, 32, 24);
      geo.scale(spec.scale[0], spec.scale[1], spec.scale[2]);
      sculptClayGeometry(geo, 0.022, spec.seed);
      geometries.push(geo);

      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials, {
        roughness: 0.94,
        bumpScale: 0.018
      });
      const mesh = new Mesh(geo, mat);
      const basePos = new Vector3(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.position.copy(basePos);
      mesh.rotation.y = spec.rotY;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      const shadow = makeContactShadow(spec.scale[0] * 2.55, spec.scale[2] * 2.55, spec.pos[0], spec.pos[2]);
      return {
        mesh,
        shadow,
        spec,
        basePos,
        index: idx,
        offset: new Vector3(),
        vel: new Vector3(),
        hopOffset: 0
      };
    });

    // ---- 3. Gentle Rising Golden Sparkle Motes ----
    const SPARK_COUNT = 18;
    const sparkPositions = new Float32Array(SPARK_COUNT * 3);
    const sparkSizes = new Float32Array(SPARK_COUNT);
    const sparkAlphas = new Float32Array(SPARK_COUNT);
    const sparkMeta = Array.from({ length: SPARK_COUNT }, (_, i) => {
      const angle = (i / SPARK_COUNT) * Math.PI * 2 + (i % 3) * 0.4;
      const radius = 0.55 + ((i * 37) % 100) / 100 * 1.55;
      return {
        x: -0.15 + Math.cos(angle) * radius,
        z: Math.sin(angle) * radius * 0.82,
        speed: 0.18 + ((i * 23) % 10) * 0.018,
        phase: ((i * 53) % 100) / 100,
        size: 0.14 + ((i * 19) % 10) * 0.014,
        drift: 0.06 + ((i * 13) % 10) * 0.008
      };
    });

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

    // ---- Pointer Interactivity & Click Spin Physics ----
    const raycaster = new Raycaster();
    const pointerPlane = new Plane(new Vector3(0, 1, 0), -0.05);
    const pointerNdc = new Vector2();
    const pointerWorld = new Vector3();
    let pointerActive = false;

    // Compass needle angle & spring angular velocity (default diagonal NE like artwork)
    const restAngle = -Math.PI * 0.24;
    let needleAngle = restAngle;
    let needleVel = 0;

    // Click pulse state
    let pulseAge = 10;

    const updatePointer = clientX => clientY => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(pointerPlane, pointerWorld)) {
        pointerActive = true;
      }
    };

    const onPointerMove = e => {
      if (!interactive) return;
      updatePointer(e.clientX)(e.clientY);
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onPointerDown = () => {
      if (!interactive) return;
      // Kick a joyful magnetic spin + stepping-stone hop wave
      needleVel += 13.5;
      pulseAge = 0;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });

    // ---- Responsive Sizing ----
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

    // ---- Pause offscreen / hidden tab to keep GPU light ----
    let isVisible = true;
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            entries => {
              isVisible = Boolean(entries[0]?.isIntersecting);
            },
            { threshold: 0.05 }
          )
        : null;
    if (io) io.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = now => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;
      pulseAge += dt;

      // 1. Compass floating bob & gentle studio breathing tilt
      const compassBob = Math.sin(elapsed * 1.18) * 0.075;
      const compassPulseLift = pulseAge < 0.75 ? Math.sin((pulseAge / 0.75) * Math.PI) * 0.14 : 0;
      compassGroup.position.y = compassBasePos.y + compassBob + compassPulseLift;
      compassGroup.rotation.x = Math.sin(elapsed * 0.85 + 0.5) * 0.048;
      compassGroup.rotation.z = Math.cos(elapsed * 0.72) * 0.042;

      const cShadowScale = 1 - (compassBob + compassPulseLift) * 0.45;
      compassShadow.scale.set(cShadowScale, cShadowScale, 1);
      compassShadow.material.opacity = 0.85 - (compassBob + compassPulseLift) * 0.55;

      // 2. Magnetic coral compass needle spring physics
      let targetAngle = restAngle + Math.sin(elapsed * 1.4) * 0.16 + Math.sin(elapsed * 0.53) * 0.08;
      if (pointerActive) {
        const dx = pointerWorld.x - compassBasePos.x;
        const dz = pointerWorld.z - compassBasePos.z;
        if (dx * dx + dz * dz > 0.02) {
          targetAngle = Math.atan2(dx, -dz);
        }
      }
      // Shortest angular delta for smooth magnetic seeking (unless fast-spinning from click)
      let diff = ((targetAngle - needleAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      if (Math.abs(needleVel) > 6) {
        // Let click spin carry momentum before snapping back
        needleVel *= Math.exp(-2.8 * dt);
      } else {
        needleVel += diff * 18.0 * dt;
        needleVel *= Math.exp(-5.4 * dt);
      }
      needleAngle += needleVel * dt;
      needlePivot.rotation.y = needleAngle;
      needlePivot.position.y = 0.085 + Math.sin(elapsed * 2.1) * 0.008 + compassPulseLift * 0.12;

      // Spin halo ring pulse on click
      if (pulseAge < 0.95) {
        const p = pulseAge / 0.95;
        const s = 2.1 + p * 2.4;
        spinHalo.scale.set(s, s, 1);
        haloMat.opacity = Math.sin(p * Math.PI) * 0.75;
      } else {
        haloMat.opacity = 0;
      }

      // 3. Stepping-stone pebbles: staggered floating + hover spring nudge + click hop wave
      for (let i = 0; i < pebbles.length; i++) {
        const pb = pebbles[i];
        const bob = Math.sin(elapsed * 1.32 + pb.spec.phase) * pb.spec.bobAmp;

        // Sequential hop wave after clicking (0.08s stagger per pebble)
        const hopT = pulseAge - (0.08 + i * 0.11);
        const hop = hopT > 0 && hopT < 0.52 ? Math.sin((hopT / 0.52) * Math.PI) * 0.24 : 0;

        // Gentle pointer hover repulsion & lift
        let targetOx = 0;
        let targetOy = 0;
        let targetOz = 0;
        if (pointerActive) {
          const dx = pb.basePos.x - pointerWorld.x;
          const dz = pb.basePos.z - pointerWorld.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 1.35) {
            const strength = (1 - dist / 1.35) * 0.22;
            const inv = dist > 0.001 ? 1 / dist : 0;
            targetOx = dx * inv * strength;
            targetOz = dz * inv * strength;
            targetOy = strength * 0.75;
          }
        }

        pb.vel.x += (targetOx - pb.offset.x) * 26 * dt;
        pb.vel.y += (targetOy - pb.offset.y) * 26 * dt;
        pb.vel.z += (targetOz - pb.offset.z) * 26 * dt;
        const damp = Math.exp(-6.5 * dt);
        pb.vel.multiplyScalar(damp);
        pb.offset.addScaledVector(pb.vel, dt);

        const totalY = bob + hop + pb.offset.y;
        pb.mesh.position.set(
          pb.basePos.x + pb.offset.x,
          pb.basePos.y + totalY,
          pb.basePos.z + pb.offset.z
        );
        pb.mesh.rotation.x = Math.sin(elapsed * 1.05 + pb.spec.phase) * 0.08 + pb.offset.z * 0.35;
        pb.mesh.rotation.z = Math.cos(elapsed * 0.92 + pb.spec.phase) * 0.08 - pb.offset.x * 0.35;
        pb.mesh.rotation.y = pb.spec.rotY + Math.sin(elapsed * 0.6 + pb.spec.phase) * 0.07;

        const shScale = Math.max(0.68, 1 - totalY * 0.52);
        pb.shadow.position.x = pb.mesh.position.x;
        pb.shadow.position.z = pb.mesh.position.z;
        pb.shadow.scale.set(shScale, shScale, 1);
        pb.shadow.material.opacity = Math.max(0.32, 0.82 - totalY * 0.75);
      }

      // 4. Rising golden sparkles
      const boost = pulseAge < 0.9 ? 1.45 : 1.0;
      const posAttr = sparkGeo.attributes.position;
      const sizeAttr = sparkGeo.attributes.aSize;
      const alphaAttr = sparkGeo.attributes.aAlpha;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const m = sparkMeta[i];
        const t = (elapsed * m.speed + m.phase) % 1;
        const y = -0.32 + t * 1.75;
        const x = m.x + Math.sin(elapsed * 1.1 + i) * m.drift;
        const z = m.z + Math.cos(elapsed * 0.9 + i * 1.3) * m.drift;
        posAttr.setXYZ(i, x, y, z);
        sizeAttr.setX(i, m.size * boost);
        alphaAttr.setX(i, Math.sin(t * Math.PI) * 0.68);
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
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      textures.forEach(t => t.dispose());
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch {}
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [alt, fallbackMode, interactive]);

  if (fallbackMode) {
    return (
      <div className="rb-clay-stage rb-clay-stage--static">
        <img src={fallbackSrc} alt={alt} className="rb-clay-fallback-img" decoding="async" />
      </div>
    );
  }

  return <div ref={containerRef} className="rb-clay-stage" data-rb-clay-mode="apply-compass" />;
};

export default ApplyCompassClayScene;
