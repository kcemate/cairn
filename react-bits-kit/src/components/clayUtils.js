import {
  CanvasTexture,
  Color,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3
} from 'three';

/**
 * Generates deterministic procedural matte-clay bump and roughness CanvasTextures.
 * Produces authentic velvety hand-molded clay (roughness ~0.81-0.86, metalness 0).
 */
export function createClayTextures(initialSeed = 42193) {
  const size = 256;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = initialSeed >>> 0;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 44;
    const bright = rand() > 0.5;
    const g = bCtx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, bright ? 'rgba(210,210,210,0.14)' : 'rgba(65,65,65,0.14)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = g;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  const imgData = bCtx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const grain = (rand() - 0.5) * 18;
    const v = Math.max(0, Math.min(255, data[i] + grain));
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
  }
  bCtx.putImageData(imgData, 0, 0);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#d6d6d6';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 50; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 16 + rand() * 38;
    const g = rCtx.createRadialGradient(x, y, 0, x, y, r);
    const val = rand() > 0.5 ? 228 : 198;
    g.addColorStop(0, `rgba(${val},${val},${val},0.22)`);
    g.addColorStop(1, 'rgba(214,214,214,0)');
    rCtx.fillStyle = g;
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();
  }

  const bumpMap = new CanvasTexture(bumpCanvas);
  bumpMap.wrapS = RepeatWrapping;
  bumpMap.wrapT = RepeatWrapping;
  bumpMap.repeat.set(1.6, 1.6);

  const roughnessMap = new CanvasTexture(roughCanvas);
  roughnessMap.wrapS = RepeatWrapping;
  roughnessMap.wrapT = RepeatWrapping;
  roughnessMap.repeat.set(1.6, 1.6);

  return { bumpMap, roughnessMap };
}

/**
 * Creates a soft radial gradient CanvasTexture for surface glows & grounded shadows.
 */
export function createRadialGlowTexture(stops) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([offset, color]) => g.addColorStop(offset, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/**
 * Creates a soft vertical rising light veil texture for emerald glow accents.
 */
export function createLightVeilTexture() {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const bottomFade = Math.sin(Math.min(1, (1 - v) / 0.14) * (Math.PI / 2));
    const topFade = Math.pow(v, 1.55);
    const vertical = bottomFade * topFade;
    for (let x = 0; x < w; x++) {
      const u = (x / (w - 1)) * 2 - 1;
      const spread = 0.56 + (1 - v) * 0.34;
      const horiz = Math.exp(-Math.pow(u / spread, 2) * 2.4);
      const alpha = Math.max(0, Math.min(1, vertical * horiz * 0.42));
      const idx = (y * w + x) * 4;
      img.data[idx] = 255;
      img.data[idx + 1] = 247;
      img.data[idx + 2] = 204;
      img.data[idx + 3] = Math.round(alpha * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/**
 * Applies smooth low-frequency hand-molded clay surface undulation directly to
 * vertex positions (pure function of xyz -> zero seam cracks) and recomputes normals.
 */
export function sculptClayGeometry(geometry, amplitude, seed = 0, dishTop = false) {
  const pos = geometry.attributes.position;
  const v = new Vector3();
  const n = new Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const len = v.length() || 1;
    n.copy(v).divideScalar(len);

    const wave1 = Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 - seed * 0.6) * Math.sin(v.z * 2.9 + seed * 1.3);
    const wave2 = Math.cos(v.x * 5.2 - v.z * 4.1 + seed * 2.1) * Math.sin(v.y * 4.6 + seed * 0.8);
    const disp = (wave1 * 0.72 + wave2 * 0.28) * amplitude;
    v.addScaledVector(n, disp);

    if (dishTop && v.y > 0.08) {
      const r2 = v.x * v.x + v.z * v.z;
      const bowl = Math.exp(-r2 * 1.45) * 0.085;
      v.y -= bowl;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds a matte-clay MeshStandardMaterial with shared procedural maps.
 */
export function makeMatteClayMaterial(hex, bumpMap, roughnessMap, materialsRegistry, options = {}) {
  const mat = new MeshStandardMaterial({
    color: new Color(hex),
    roughness: options.roughness ?? 0.96,
    roughnessMap,
    metalness: 0.0,
    bumpMap,
    bumpScale: options.bumpScale ?? 0.018,
    emissive: options.emissive ? new Color(options.emissive) : new Color(0x000000),
    emissiveIntensity: options.emissiveIntensity ?? 0
  });
  if (materialsRegistry) materialsRegistry.push(mat);
  return mat;
}

/**
 * Golden spark motes GLSL shaders (crisp soft golden-white glow on light cream).
 */
export const SPARK_VERTEX = `
  attribute float aSize;
  attribute float aAlpha;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (260.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const SPARK_FRAGMENT = `
  varying float vAlpha;
  void main() {
    if (vAlpha <= 0.005) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;
    float core = exp(-d * d * 8.5);
    float halo = pow(max(0.0, 1.0 - d), 2.2) * 0.75;
    vec3 warmGold = vec3(0.965, 0.735, 0.275);
    vec3 creamCore = vec3(1.0, 0.985, 0.905);
    vec3 col = mix(warmGold, creamCore, clamp(core * 1.15, 0.0, 1.0));
    float alpha = clamp((core + halo) * vAlpha, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;
