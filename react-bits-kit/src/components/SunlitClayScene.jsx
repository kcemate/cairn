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
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  SPARK_FRAGMENT,
  SPARK_VERTEX,
  createClayTextures,
  createLightVeilTexture,
  createRadialGlowTexture,
  makeMatteClayMaterial,
  sculptClayGeometry
} from './clayUtils.js';

/**
 * Builds a chunky, hand-molded rounded L-shaped clay block via beveled ExtrudeGeometry.
 */
function createClayLGeometry(scale = 1, seed = 1) {
  const w = 0.96 * scale;
  const h = 0.96 * scale;
  const t = 0.44 * scale;
  const r = 0.14 * scale;
  const ir = 0.12 * scale;

  const shape = new Shape();
  shape.moveTo(r, 0);
  shape.lineTo(w - r, 0);
  shape.quadraticCurveTo(w, 0, w, r);
  shape.lineTo(w, t - r);
  shape.quadraticCurveTo(w, t, w - r, t);
  shape.lineTo(t + ir, t);
  shape.quadraticCurveTo(t, t, t, t + ir);
  shape.lineTo(t, h - r);
  shape.quadraticCurveTo(t, h, t - r, h);
  shape.lineTo(r, h);
  shape.quadraticCurveTo(0, h, 0, h - r);
  shape.lineTo(0, r);
  shape.quadraticCurveTo(0, 0, r, 0);

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.24 * scale,
    bevelEnabled: true,
    bevelThickness: 0.15 * scale,
    bevelSize: 0.13 * scale,
    bevelSegments: 7,
    curveSegments: 14
  });

  geo.center();
  return sculptClayGeometry(geo, 0.018 * scale, seed);
}

/* ==========================================================================
   Faithful 10-Piece Floating Cluster Blueprint (matching reference artwork)
   ========================================================================== */

const FLOATING_PIECES = [
  {
    type: 'cube',
    size: 0.46,
    color: '#F2CF6E',
    pos: [-0.04, 2.28, 0.08],
    rot: [0.38, -0.52, 0.24],
    bobAmp: 0.085,
    bobFreq: 0.88,
    swayAmp: 0.04,
    rotSpeed: [0.16, 0.22, 0.1],
    phase: 0.4
  },
  {
    type: 'cube',
    size: 0.84,
    color: '#F1B696',
    pos: [-0.94, 1.56, 0.22],
    rot: [0.18, 0.48, -0.14],
    bobAmp: 0.095,
    bobFreq: 0.72,
    swayAmp: 0.045,
    rotSpeed: [0.11, -0.14, 0.08],
    phase: 1.35
  },
  {
    type: 'cube',
    size: 0.62,
    color: '#DE8B6B',
    pos: [0.76, 1.64, -0.12],
    rot: [0.44, -0.62, -0.28],
    bobAmp: 0.09,
    bobFreq: 0.82,
    swayAmp: 0.05,
    rotSpeed: [-0.14, 0.18, 0.11],
    phase: 2.2
  },
  {
    type: 'L',
    scale: 0.96,
    color: '#F2CE6C',
    pos: [0.22, 1.06, 0.56],
    rot: [0.22, -0.44, Math.PI],
    bobAmp: 0.08,
    bobFreq: 0.68,
    swayAmp: 0.042,
    rotSpeed: [0.12, 0.15, -0.09],
    phase: 3.05
  },
  {
    type: 'cube',
    size: 0.5,
    color: '#EAA683',
    pos: [-1.62, 0.78, 0.04],
    rot: [0.34, 0.58, 0.36],
    bobAmp: 0.105,
    bobFreq: 0.96,
    swayAmp: 0.055,
    rotSpeed: [0.18, 0.16, -0.14],
    phase: 4.1
  },
  {
    type: 'cube',
    size: 0.78,
    color: '#F3D171',
    pos: [-0.52, 0.48, 0.62],
    rot: [0.14, 0.36, -0.1],
    bobAmp: 0.082,
    bobFreq: 0.76,
    swayAmp: 0.038,
    rotSpeed: [-0.1, 0.14, 0.09],
    phase: 5.0
  },
  {
    type: 'cube',
    size: 0.42,
    color: '#EECA68',
    pos: [1.38, 0.86, 0.14],
    rot: [-0.28, -0.54, 0.38],
    bobAmp: 0.11,
    bobFreq: 1.04,
    swayAmp: 0.058,
    rotSpeed: [0.2, -0.19, 0.15],
    phase: 0.95
  },
  {
    type: 'L',
    scale: 0.94,
    color: '#DD8868',
    pos: [-1.14, -0.04, 0.42],
    rot: [-0.18, 0.46, 0.16],
    bobAmp: 0.086,
    bobFreq: 0.74,
    swayAmp: 0.046,
    rotSpeed: [0.11, -0.13, 0.1],
    phase: 2.65
  },
  {
    type: 'cube',
    size: 0.76,
    color: '#E49B7D',
    pos: [0.76, 0.14, 0.28],
    rot: [0.36, -0.58, -0.34],
    bobAmp: 0.09,
    bobFreq: 0.79,
    swayAmp: 0.045,
    rotSpeed: [-0.13, -0.16, 0.11],
    phase: 3.85
  },
  {
    type: 'cube',
    size: 0.58,
    color: '#E79D78',
    pos: [0.02, -0.34, 0.46],
    rot: [0.42, 0.52, -0.22],
    bobAmp: 0.075,
    bobFreq: 0.92,
    swayAmp: 0.036,
    rotSpeed: [0.15, 0.18, -0.12],
    phase: 1.85
  }
];

/* ==========================================================================
   SunlitClayScene React Component (Module 1: First Principles)
   ========================================================================== */

const SunlitClayScene = ({
  fallbackSrc = '../assets/sunlit-hero.jpg',
  alt = 'Floating warm coral and butter-gold matte clay blocks lifting above a glowing emerald clay foundation',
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
    const camera = new PerspectiveCamera(36, 16 / 9, 0.1, 40);
    const lookTarget = new Vector3(0, 0.42, 0);
    camera.position.set(0, 0.68, 8.25);
    camera.lookAt(lookTarget);

    // ---- Warm Daylight Studio Lighting Rig ----
    const hemiLight = new HemisphereLight(0xfffdf8, 0xe8cbb4, 1.38);
    scene.add(hemiLight);

    const keyLight = new DirectionalLight(0xfff8ec, 1.48);
    keyLight.position.set(-4.2, 6.4, 5.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.5;
    keyLight.shadow.camera.far = 18;
    const d = 3.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.radius = 5;
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0xffe9cf, 0.56);
    rimLight.position.set(4.6, 2.8, -3.2);
    scene.add(rimLight);

    const bedrockLight = new PointLight(0xffe9a6, 1.35, 5.4, 1.5);
    bedrockLight.position.set(0, -0.82, 0.12);
    scene.add(bedrockLight);

    // ---- Procedural Matte Clay Maps ----
    const { bumpMap, roughnessMap } = createClayTextures(42193);
    textures.push(bumpMap, roughnessMap);

    // ---- Studio Floor Soft Shadow Receiver ----
    const floorGeo = new PlaneGeometry(14, 14);
    geometries.push(floorGeo);
    const floorMat = new ShadowMaterial({ color: 0x7a5c44, opacity: 0.15 });
    materials.push(floorMat);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.68;
    floor.receiveShadow = true;
    scene.add(floor);

    const contactTex = createRadialGlowTexture([
      [0, 'rgba(72, 86, 74, 0.28)'],
      [0.45, 'rgba(92, 82, 68, 0.14)'],
      [1, 'rgba(92, 82, 68, 0)']
    ]);
    textures.push(contactTex);
    const contactGeo = new PlaneGeometry(3.2, 2.7);
    geometries.push(contactGeo);
    const contactMat = new MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false
    });
    materials.push(contactMat);
    const contactShadow = new Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0.05, -1.67, 0.02);
    scene.add(contactShadow);

    // ---- Emerald Foundation Cushion (bottom center) ----
    const emeraldGroup = new Group();
    emeraldGroup.position.set(0, -1.38, 0);
    scene.add(emeraldGroup);

    const cushionGeo = sculptClayGeometry(new RoundedBoxGeometry(2.08, 0.58, 2.08, 8, 0.23), 0.024, 11.7, true);
    geometries.push(cushionGeo);
    const emeraldMat = makeMatteClayMaterial('#54B38B', bumpMap, roughnessMap, materials);
    const cushionMesh = new Mesh(cushionGeo, emeraldMat);
    cushionMesh.rotation.y = 0.58;
    cushionMesh.castShadow = true;
    cushionMesh.receiveShadow = true;
    emeraldGroup.add(cushionMesh);

    const topGlowTex = createRadialGlowTexture([
      [0, 'rgba(255, 250, 212, 0.92)'],
      [0.35, 'rgba(222, 244, 178, 0.62)'],
      [0.72, 'rgba(130, 214, 168, 0.16)'],
      [1, 'rgba(130, 214, 168, 0)']
    ]);
    textures.push(topGlowTex);
    const topGlowGeo = new PlaneGeometry(1.78, 1.78);
    geometries.push(topGlowGeo);
    const topGlowMat = new MeshBasicMaterial({
      map: topGlowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.88
    });
    materials.push(topGlowMat);
    const topGlow = new Mesh(topGlowGeo, topGlowMat);
    topGlow.rotation.x = -Math.PI / 2;
    topGlow.position.y = 0.275;
    emeraldGroup.add(topGlow);

    const veilTex = createLightVeilTexture();
    textures.push(veilTex);
    const veilGeo = new PlaneGeometry(1.75, 1.45);
    geometries.push(veilGeo);
    const veilMat = new MeshBasicMaterial({
      map: veilTex,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      opacity: 0.72
    });
    materials.push(veilMat);
    const veilA = new Mesh(veilGeo, veilMat);
    veilA.position.y = 0.94;
    emeraldGroup.add(veilA);
    const veilB = new Mesh(veilGeo, veilMat);
    veilB.position.y = 0.94;
    veilB.rotation.y = Math.PI / 2;
    emeraldGroup.add(veilB);

    // ---- 10 Independently Floating Matte Clay Pieces ----
    const clusterGroup = new Group();
    scene.add(clusterGroup);

    const pieces = FLOATING_PIECES.map((spec, idx) => {
      let geo;
      if (spec.type === 'L') {
        geo = createClayLGeometry(spec.scale, idx * 3.7 + 1.2);
      } else {
        const radius = spec.size * 0.25;
        geo = sculptClayGeometry(
          new RoundedBoxGeometry(spec.size, spec.size, spec.size, 6, radius),
          spec.size * 0.026,
          idx * 2.9 + 0.7
        );
      }
      geometries.push(geo);

      const mat = makeMatteClayMaterial(spec.color, bumpMap, roughnessMap, materials);
      const mesh = new Mesh(geo, mat);
      const basePos = new Vector3(...spec.pos);
      mesh.position.copy(basePos);
      mesh.rotation.set(...spec.rot);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      clusterGroup.add(mesh);

      return {
        spec,
        mesh,
        basePos,
        baseRot: new Vector3(...spec.rot),
        offset: new Vector3(),
        vel: new Vector3(),
        rotOffset: new Vector3(),
        rotVel: new Vector3()
      };
    });

    // ---- Rising Golden Light Motes (30 steady + 16 click-burst slots) ----
    const STEADY_MOTES = 30;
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
        age: isBurst ? 99 : Math.random() * 4.5,
        life: isBurst ? 1.5 : 3.2 + Math.random() * 2.6,
        x: (Math.random() - 0.5) * 1.45,
        y: -1.05 + Math.random() * 2.8,
        z: (Math.random() - 0.5) * 1.15,
        vx: (Math.random() - 0.5) * 0.12,
        vy: 0.36 + Math.random() * 0.32,
        vz: (Math.random() - 0.5) * 0.1,
        size: 0.16 + Math.random() * 0.22,
        twinkleSeed: Math.random() * Math.PI * 2
      };
    });

    const resetSteadyMote = m => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * 0.85;
      m.age = 0;
      m.life = 3.0 + Math.random() * 2.6;
      m.x = Math.cos(angle) * dist;
      m.y = -1.08 + Math.random() * 0.18;
      m.z = Math.sin(angle) * dist * 0.85;
      m.vx = (Math.random() - 0.5) * 0.14;
      m.vy = 0.38 + Math.random() * 0.34;
      m.vz = (Math.random() - 0.5) * 0.12;
      m.size = 0.16 + Math.random() * 0.22;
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

    // ---- Pointer Parallax, Hover Nudge & Click Peel Impulse ----
    const pointerNdc = new Vector2(0, 0);
    const pointerSmooth = new Vector2(0, 0);
    const pointerWorld = new Vector3(0, 0.7, 0.3);
    const raycaster = new Raycaster();
    const interactionPlane = new Plane(new Vector3(0, 0, 1), -0.25);
    let pointerInside = false;
    let peelGlow = 0;
    let baseCamZ = 8.25;

    const updateSize = () => {
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      const aspect = width / height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = aspect;
      baseCamZ = aspect < 1.15 ? 8.25 + (1.15 - aspect) * 3.4 : 8.25;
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
      peelGlow = 1.0;

      const clusterCenter = new Vector3(0, 0.55, 0.1);
      const dir = new Vector3();
      pieces.forEach(p => {
        dir.copy(p.basePos).sub(clusterCenter);
        if (dir.lengthSq() < 0.01) dir.set(0, 1, 0.2);
        dir.normalize();
        const boost = 2.6 + Math.random() * 0.9;
        p.vel.x += dir.x * boost;
        p.vel.y += Math.max(0.2, dir.y * 0.85 + 0.55) * (boost * 0.72);
        p.vel.z += dir.z * (boost * 0.55);
        p.rotVel.x += (Math.random() - 0.5) * 2.2;
        p.rotVel.y += (Math.random() - 0.5) * 2.4;
        p.rotVel.z += (Math.random() - 0.5) * 1.8;
      });

      for (let i = STEADY_MOTES; i < TOTAL_MOTES; i++) {
        const m = motes[i];
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * 0.78;
        m.active = true;
        m.age = 0;
        m.life = 1.15 + Math.random() * 0.9;
        m.x = Math.cos(angle) * dist;
        m.y = -1.04 + Math.random() * 0.14;
        m.z = Math.sin(angle) * dist * 0.8;
        m.vx = Math.cos(angle) * (0.45 + Math.random() * 0.55);
        m.vy = 1.15 + Math.random() * 1.15;
        m.vz = Math.sin(angle) * (0.35 + Math.random() * 0.45);
        m.size = 0.22 + Math.random() * 0.22;
      }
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
    const tmpRepel = new Vector3();

    const animate = now => {
      raf = 0;
      if (!alive || !visible || document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const targetPx = pointerInside ? pointerNdc.x : 0;
      const targetPy = pointerInside ? pointerNdc.y : 0;
      const camLerp = 1 - Math.exp(-dt * 4.5);
      pointerSmooth.x += (targetPx - pointerSmooth.x) * camLerp;
      pointerSmooth.y += (targetPy - pointerSmooth.y) * camLerp;

      const orbitX = pointerSmooth.x * 1.05 + Math.sin(elapsed * 0.32) * 0.14;
      const orbitY = 0.68 + pointerSmooth.y * 0.56 + Math.cos(elapsed * 0.26) * 0.05;
      camera.position.set(orbitX, orbitY, baseCamZ - Math.abs(pointerSmooth.x) * 0.14);
      camera.lookAt(lookTarget);

      if (interactive && pointerInside) {
        raycaster.setFromCamera(pointerNdc, camera);
        raycaster.ray.intersectPlane(interactionPlane, pointerWorld);
      }

      peelGlow *= Math.exp(-dt * 2.2);
      const breath = 0.5 + 0.5 * Math.sin(elapsed * 1.45);
      bedrockLight.intensity = 1.25 + breath * 0.32 + peelGlow * 1.15;
      topGlowMat.opacity = Math.min(1, 0.8 + breath * 0.12 + peelGlow * 0.18);
      veilMat.opacity = Math.min(0.95, 0.62 + breath * 0.14 + peelGlow * 0.25);

      const stiffness = 13.5;
      const damping = 4.6;
      const rotStiffness = 11.0;
      const rotDamping = 4.4;

      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        const s = p.spec;

        const idleX = Math.sin(elapsed * (s.bobFreq * 0.72) + s.phase * 1.3) * s.swayAmp;
        const idleY = Math.sin(elapsed * s.bobFreq + s.phase) * s.bobAmp;
        const idleZ = Math.cos(elapsed * (s.bobFreq * 0.65) + s.phase * 0.9) * (s.swayAmp * 0.7);

        if (interactive && pointerInside) {
          tmpRepel.set(
            p.basePos.x + idleX + p.offset.x - pointerWorld.x,
            p.basePos.y + idleY + p.offset.y - pointerWorld.y,
            (p.basePos.z + idleZ + p.offset.z - pointerWorld.z) * 0.55
          );
          const dist = tmpRepel.length();
          const radius = 1.45;
          if (dist < radius && dist > 0.001) {
            const strength = Math.pow(1 - dist / radius, 2) * 5.8;
            tmpRepel.divideScalar(dist);
            p.vel.x += tmpRepel.x * strength * dt;
            p.vel.y += tmpRepel.y * strength * dt;
            p.vel.z += tmpRepel.z * strength * 0.45 * dt;
            p.rotVel.y += tmpRepel.x * strength * 0.5 * dt;
            p.rotVel.x -= tmpRepel.y * strength * 0.5 * dt;
          }
        }

        p.vel.x += (-stiffness * p.offset.x - damping * p.vel.x) * dt;
        p.vel.y += (-stiffness * p.offset.y - damping * p.vel.y) * dt;
        p.vel.z += (-stiffness * p.offset.z - damping * p.vel.z) * dt;
        p.offset.addScaledVector(p.vel, dt);

        p.rotVel.x += (-rotStiffness * p.rotOffset.x - rotDamping * p.rotVel.x) * dt;
        p.rotVel.y += (-rotStiffness * p.rotOffset.y - rotDamping * p.rotVel.y) * dt;
        p.rotVel.z += (-rotStiffness * p.rotOffset.z - rotDamping * p.rotVel.z) * dt;
        p.rotOffset.addScaledVector(p.rotVel, dt);

        p.mesh.position.set(
          p.basePos.x + idleX + p.offset.x,
          p.basePos.y + idleY + p.offset.y,
          p.basePos.z + idleZ + p.offset.z
        );

        p.mesh.rotation.set(
          p.baseRot.x + Math.sin(elapsed * s.rotSpeed[0] + s.phase) * 0.16 + p.rotOffset.x,
          p.baseRot.y + Math.sin(elapsed * s.rotSpeed[1] + s.phase * 1.4) * 0.22 + p.rotOffset.y,
          p.baseRot.z + Math.cos(elapsed * s.rotSpeed[2] + s.phase * 0.7) * 0.14 + p.rotOffset.z
        );
      }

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
        m.x += (m.vx + Math.sin(elapsed * 1.8 + m.twinkleSeed) * 0.08) * dt;
        m.y += m.vy * dt;
        m.z += m.vz * dt;
        if (m.isBurst) {
          m.vx *= Math.exp(-dt * 1.8);
          m.vz *= Math.exp(-dt * 1.8);
          m.vy *= Math.exp(-dt * 0.8);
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
      data-rb-clay-mode="first-principles"
    />
  );
};

export default SunlitClayScene;
