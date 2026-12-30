import React, { Component, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import ClickSparkCanvas from './components/ClickSparkCanvas.jsx';
import SunlitClayScene from './components/SunlitClayScene.jsx';
import FirstPrinciplesPart2ClayScene from './components/FirstPrinciplesPart2ClayScene.jsx';
import SecondOrderClayScene from './components/SecondOrderClayScene.jsx';
import SecondOrderPart2ClayScene from './components/SecondOrderPart2ClayScene.jsx';
import SystemsClayScene from './components/SystemsClayScene.jsx';
import SystemsPart2ClayScene from './components/SystemsPart2ClayScene.jsx';
import GameTheoryClayScene from './components/GameTheoryClayScene.jsx';
import GameTheoryPart2ClayScene from './components/GameTheoryPart2ClayScene.jsx';
import ApplyCompassClayScene from './components/ApplyCompassClayScene.jsx';

import './islands.css';

/* ==========================================================================
   Shared Helpers & Error Boundary
   ========================================================================== */

const mountedRoots = new Set();
const cleanupHandlers = new Set();

function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function canUseWebGL2() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha: true });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function numAttr(el, name, fallback) {
  const raw = el.getAttribute(name);
  if (raw == null || raw.trim() === '') return fallback;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function boolAttr(el, name, fallback) {
  const raw = el.getAttribute(name);
  if (raw == null || raw.trim() === '') return fallback;
  const v = raw.trim().toLowerCase();
  if (v === 'true' || v === '1' || v === 'yes') return true;
  if (v === 'false' || v === '0' || v === 'no') return false;
  return fallback;
}

function parseColorList(raw, fallback) {
  if (!raw || !raw.trim()) return fallback;
  const parts = raw
    .split(',')
    .map(part => part.trim())
    .filter(Boolean);
  return parts.length ? parts : fallback;
}

function trackRoot(host) {
  const root = createRoot(host);
  mountedRoots.add(root);
  return root;
}

class IslandErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully degrade to static fallback artwork without crashing the page
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

/* ==========================================================================
   1. ClickSpark Global Overlay Island (`data-rb-click-spark`)
   ========================================================================== */

function mountClickSpark(el) {
  if (el.dataset.rbMounted) return;
  if (prefersReducedMotion()) {
    el.dataset.rbMounted = 'static';
    return;
  }

  const colors = parseColorList(el.getAttribute('data-spark-color'), ['#FF7A30', '#F5B73B', '#269B6C']);
  const sparkCount = Math.max(4, Math.min(20, Math.round(numAttr(el, 'data-spark-count', 10))));
  const sparkRadius = numAttr(el, 'data-spark-radius', 26);
  const sparkSize = numAttr(el, 'data-spark-size', 11);
  const sparkWidth = numAttr(el, 'data-spark-width', 2.4);
  const duration = numAttr(el, 'data-spark-duration', 420);

  el.dataset.rbMounted = 'true';
  const root = trackRoot(el);
  root.render(
    <IslandErrorBoundary fallback={null}>
      <ClickSparkCanvas
        colors={colors}
        sparkCount={sparkCount}
        sparkRadius={sparkRadius}
        sparkSize={sparkSize}
        sparkWidth={sparkWidth}
        duration={duration}
      />
    </IslandErrorBoundary>
  );
}

/* ==========================================================================
   2. Matte-Clay 3D Studio Dioramas (`data-rb-clay-scene`)
   ========================================================================== */

const DEFAULT_FP_ALT =
  'Floating warm coral and butter-gold matte clay blocks lifting above a glowing emerald clay foundation';
const DEFAULT_SO_ALT =
  'Floating warm coral, butter-gold, and emerald matte clay dominoes rippling above concentric emerald clay rings';
const DEFAULT_SO2_ALT =
  'Sculpted coral one-way clay archway and open butter-gold reversible doorway with a glowing emerald sphere floating above concentric ripple rings';
const DEFAULT_SYS_ALT =
  'Floating matte-clay emerald stock hub connected to four warm pastel nodes along a glowing orbital flow loop';
const DEFAULT_SYS2_ALT =
  'A matte-clay emerald triangular fulcrum supporting a sage balance beam where one butter-gold leverage sphere lifts a tall stack of coral clay blocks beside four ascending pastel stepping spheres';
const DEFAULT_GT_ALT =
  'A sculpted matte-clay strategy board with a coral pawn and emerald pawn facing each other across a floating butter-gold segmented pie';
const DEFAULT_GT2_ALT =
  'An emerald matte-clay dais holding a coral auction gavel, a glowing butter-gold signal seal, a terracotta boat with flame beacon, and floating pastel mirror rings';
const DEFAULT_FP2_ALT =
  'A floating coral matte-clay glider soaring above three stacked emerald, sage, and butter-gold foundational clay layers';
const DEFAULT_APPLY_ALT =
  'A floating handmade matte clay compass with a coral needle resting beside three warm clay stepping stones';

function readClayMode(el) {
  const raw = (el.getAttribute('data-scene-mode') || 'first-principles').trim().toLowerCase();
  if (raw === 'first-principles-part-2') return 'first-principles-part-2';
  if (raw === 'second-order-part-2') return 'second-order-part-2';
  if (raw === 'second-order') return 'second-order';
  if (raw === 'systems-thinking-part-2') return 'systems-thinking-part-2';
  if (raw === 'systems-thinking') return 'systems-thinking';
  if (raw === 'game-theory-part-2') return 'game-theory-part-2';
  if (raw === 'game-theory') return 'game-theory';
  if (raw === 'apply-compass') return 'apply-compass';
  return 'first-principles';
}

function readClayFallback(el, mode, initialSrc, initialAlt) {
  if (mode === 'first-principles-part-2') {
    return {
      src: el.getAttribute('data-fallback-fp2') || el.getAttribute('data-fallback-src') || initialSrc || '',
      alt: el.getAttribute('data-alt-fp2') || DEFAULT_FP2_ALT
    };
  }
  if (mode === 'second-order-part-2') {
    return {
      src: el.getAttribute('data-fallback-so2') || el.getAttribute('data-fallback-second-order') || el.getAttribute('data-fallback-src') || initialSrc || '',
      alt: el.getAttribute('data-alt-so2') || DEFAULT_SO2_ALT
    };
  }
  if (mode === 'second-order') {
    return {
      src: el.getAttribute('data-fallback-second-order') || el.getAttribute('data-fallback-src') || initialSrc || '',
      alt: el.getAttribute('data-alt-second-order') || DEFAULT_SO_ALT
    };
  }
  if (mode === 'systems-thinking-part-2') {
    return {
      src: el.getAttribute('data-fallback-sys2') || el.getAttribute('data-fallback-systems') || el.getAttribute('data-fallback-src') || initialSrc || '',
      alt: el.getAttribute('data-alt-sys2') || DEFAULT_SYS2_ALT
    };
  }
  if (mode === 'systems-thinking') {
    return {
      src: el.getAttribute('data-fallback-systems') || el.getAttribute('data-fallback-src') || initialSrc || '',
      alt: el.getAttribute('data-alt-systems') || DEFAULT_SYS_ALT
    };
  }
  if (mode === 'game-theory-part-2') {
    return {
      src: el.getAttribute('data-fallback-gt2') || el.getAttribute('data-fallback-gt') || el.getAttribute('data-fallback-src') || initialSrc || '',
      alt: el.getAttribute('data-alt-gt2') || DEFAULT_GT2_ALT
    };
  }
  if (mode === 'game-theory') {
    return {
      src: el.getAttribute('data-fallback-gt') || el.getAttribute('data-fallback-src') || initialSrc || '',
      alt: el.getAttribute('data-alt-gt') || DEFAULT_GT_ALT
    };
  }
  if (mode === 'apply-compass') {
    return {
      src: el.getAttribute('data-fallback-src') || initialSrc || '',
      alt: el.getAttribute('data-alt') || initialAlt || DEFAULT_APPLY_ALT
    };
  }
  return {
    src: el.getAttribute('data-fallback-src') || initialSrc || '',
    alt: el.getAttribute('data-alt') || initialAlt || DEFAULT_FP_ALT
  };
}

function ClaySceneSwitch({ el, initialSrc, initialAlt, interactive }) {
  const [mode, setMode] = useState(() => readClayMode(el));

  useEffect(() => {
    const sync = () => setMode(readClayMode(el));
    const observer = new MutationObserver(sync);
    observer.observe(el, { attributes: true, attributeFilter: ['data-scene-mode'] });
    sync();
    return () => observer.disconnect();
  }, [el]);

  const { src, alt } = readClayFallback(el, mode, initialSrc, initialAlt);
  const staticFallback = src ? (
    <img src={src} alt={alt} className="rb-clay-fallback-img" decoding="async" />
  ) : null;

  let sceneEl;
  if (mode === 'first-principles-part-2') {
    sceneEl = <FirstPrinciplesPart2ClayScene key="first-principles-part-2" fallbackSrc={src} alt={alt} interactive={interactive} />;
  } else if (mode === 'second-order-part-2') {
    sceneEl = <SecondOrderPart2ClayScene key="second-order-part-2" fallbackSrc={src} alt={alt} interactive={interactive} />;
  } else if (mode === 'second-order') {
    sceneEl = <SecondOrderClayScene key="second-order" fallbackSrc={src} alt={alt} interactive={interactive} />;
  } else if (mode === 'systems-thinking-part-2') {
    sceneEl = <SystemsPart2ClayScene key="systems-thinking-part-2" fallbackSrc={src} alt={alt} interactive={interactive} />;
  } else if (mode === 'systems-thinking') {
    sceneEl = <SystemsClayScene key="systems-thinking" fallbackSrc={src} alt={alt} interactive={interactive} />;
  } else if (mode === 'game-theory-part-2') {
    sceneEl = <GameTheoryPart2ClayScene key="game-theory-part-2" fallbackSrc={src} alt={alt} interactive={interactive} />;
  } else if (mode === 'game-theory') {
    sceneEl = <GameTheoryClayScene key="game-theory" fallbackSrc={src} alt={alt} interactive={interactive} />;
  } else if (mode === 'apply-compass') {
    sceneEl = <ApplyCompassClayScene key="apply-compass" fallbackSrc={src} alt={alt} interactive={interactive} />;
  } else {
    sceneEl = <SunlitClayScene key="first-principles" fallbackSrc={src} alt={alt} interactive={interactive} />;
  }

  return (
    <IslandErrorBoundary key={`eb-${mode}`} fallback={staticFallback}>
      {sceneEl}
    </IslandErrorBoundary>
  );
}

function mountClayScene(el) {
  if (el.dataset.rbMounted) return;

  const existingImg = el.querySelector('img');
  const initialSrc = existingImg?.getAttribute('src') || '';
  const initialAlt = existingImg?.getAttribute('alt') || '';
  const interactive = boolAttr(el, 'data-interactive', true);

  if (prefersReducedMotion() || !canUseWebGL2()) {
    let img = existingImg;
    const syncStatic = () => {
      const mode = readClayMode(el);
      const { src, alt } = readClayFallback(el, mode, initialSrc, initialAlt);
      if (!img && src) {
        img = document.createElement('img');
        img.className = 'rb-clay-fallback-img';
        img.decoding = 'async';
        el.appendChild(img);
      }
      if (img) {
        if (src && img.getAttribute('src') !== src) img.setAttribute('src', src);
        if (alt) img.setAttribute('alt', alt);
      }
    };

    syncStatic();
    const observer = new MutationObserver(syncStatic);
    observer.observe(el, {
      attributes: true,
      attributeFilter: [
        'data-scene-mode',
        'data-fallback-src',
        'data-fallback-fp2',
        'data-fallback-second-order',
        'data-fallback-so2',
        'data-fallback-systems',
        'data-fallback-sys2',
        'data-fallback-gt',
        'data-fallback-gt2',
        'data-alt',
        'data-alt-fp2',
        'data-alt-second-order',
        'data-alt-so2',
        'data-alt-systems',
        'data-alt-sys2',
        'data-alt-gt',
        'data-alt-gt2'
      ]
    });
    cleanupHandlers.add(() => observer.disconnect());
    el.dataset.rbMounted = 'static';
    return;
  }

  const host = document.createElement('div');
  host.className = 'rb-clay-host';
  el.textContent = '';
  el.appendChild(host);
  el.dataset.rbMounted = 'true';

  const root = trackRoot(host);
  root.render(
    <ClaySceneSwitch el={el} initialSrc={initialSrc} initialAlt={initialAlt} interactive={interactive} />
  );
}

/* ==========================================================================
   Public Hydration & Cleanup API
   ========================================================================== */

export function mountReactBits(scope = document) {
  if (typeof document === 'undefined' || !scope) return;

  scope.querySelectorAll('[data-rb-click-spark]').forEach(mountClickSpark);
  scope.querySelectorAll('[data-rb-clay-scene]').forEach(mountClayScene);
}

export function unmountReactBits() {
  cleanupHandlers.forEach(fn => {
    try {
      fn();
    } catch {
      // ignore teardown errors during page unload
    }
  });
  cleanupHandlers.clear();

  mountedRoots.forEach(root => {
    try {
      root.unmount();
    } catch {
      // ignore teardown errors during page unload
    }
  });
  mountedRoots.clear();
}

if (typeof window !== 'undefined') {
  window.mountReactBits = mountReactBits;
  window.unmountReactBits = unmountReactBits;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountReactBits(document), { once: true });
  } else {
    mountReactBits(document);
  }

  window.addEventListener('pagehide', unmountReactBits);
  window.addEventListener('beforeunload', unmountReactBits);
}
