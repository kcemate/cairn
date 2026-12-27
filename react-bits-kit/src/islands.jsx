import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

import Aurora from './components/reactbits/Aurora/Aurora.jsx';
import BlurText from './components/reactbits/BlurText/BlurText.jsx';
import ClickSpark from './components/reactbits/ClickSpark/ClickSpark.jsx';
import Magnet from './components/reactbits/Magnet/Magnet.jsx';
import SpotlightCard from './components/reactbits/SpotlightCard/SpotlightCard.jsx';
import StarBorder from './components/reactbits/StarBorder/StarBorder.jsx';
import TiltedCard from './components/reactbits/TiltedCard/TiltedCard.jsx';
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
   Shared Helpers & Lifecycle Registry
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

function parseDurationSeconds(el, name, fallback) {
  const raw = el.getAttribute(name);
  if (raw == null || raw.trim() === '') return fallback;
  const text = raw.trim().toLowerCase();
  const value = Number.parseFloat(text);
  if (!Number.isFinite(value) || value <= 0) return fallback;
  if (text.endsWith('ms')) return value / 1000;
  return value;
}

function parseColorList(raw, fallback) {
  if (!raw || !raw.trim()) return fallback;
  const parts = raw
    .split(',')
    .map(part => part.trim())
    .filter(Boolean);
  return parts.length ? parts : fallback;
}

function normalizeSpotlightColor(raw, explicitIntensity) {
  const fallbackColor = '#ffffff';
  if (!raw || !raw.trim()) {
    return { color: fallbackColor, intensity: explicitIntensity ?? 0.2 };
  }
  const text = raw.trim();
  const rgbaMatch = /^rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)$/i.exec(text);
  if (rgbaMatch) {
    const [, r, g, b, aRaw] = rgbaMatch;
    const alpha = Number.parseFloat(aRaw);
    const derived = Number.isFinite(alpha) ? Math.min(0.7, Math.max(0.14, alpha)) : 0.22;
    return {
      color: `rgb(${r}, ${g}, ${b})`,
      intensity: explicitIntensity ?? derived
    };
  }
  return { color: text, intensity: explicitIntensity ?? 0.22 };
}

function trackRoot(host) {
  const root = createRoot(host);
  mountedRoots.add(root);
  return root;
}

/**
 * Preserves real DOM nodes (and all attached event listeners, IDs, focus states)
 * inside a React component tree without cloning or replacing them.
 */
function DomSlot({ nodes, className = 'rb-magnet-slot' }) {
  const slotRef = useRef(null);
  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    nodes.forEach(node => {
      if (node && node.parentNode !== slot) {
        slot.appendChild(node);
      }
    });
  }, [nodes]);
  return <span ref={slotRef} className={className} />;
}

/* ==========================================================================
   1. Aurora Island (`data-rb-aurora`)
   ========================================================================== */

function mountAurora(el) {
  if (el.dataset.rbMounted) return;

  if (prefersReducedMotion() || !canUseWebGL2()) {
    el.dataset.rbMounted = 'static';
    return;
  }

  const colorStops = parseColorList(el.getAttribute('data-colors'), ['#1E3A8A', '#34D399', '#D97706']);
  const speed = numAttr(el, 'data-speed', 0.55);
  const blend = numAttr(el, 'data-blend', 0.55);
  const amplitude = numAttr(el, 'data-amplitude', 1.1);
  const height = numAttr(el, 'data-height', 0.55);
  const scale = numAttr(el, 'data-scale', 1.0);
  const glow = numAttr(el, 'data-glow', 0.65);
  const brightness = numAttr(el, 'data-brightness', 0.95);
  const layers = numAttr(el, 'data-layers', 2);
  const opacity = numAttr(el, 'data-opacity', 0.92);
  const direction = el.getAttribute('data-direction') || 'top';
  const mouseInteraction = boolAttr(el, 'data-mouse-interaction', true);
  const intro = boolAttr(el, 'data-intro', false);

  const host = document.createElement('div');
  host.className = 'rb-aurora-host';
  host.setAttribute('aria-hidden', 'true');
  el.appendChild(host);
  el.dataset.rbMounted = 'true';

  const root = trackRoot(host);
  root.render(
    <Aurora
      colorStops={colorStops}
      speed={speed}
      blend={blend}
      amplitude={amplitude}
      height={height}
      scale={scale}
      glow={glow}
      brightness={brightness}
      layers={layers}
      opacity={opacity}
      direction={direction}
      mouseInteraction={mouseInteraction}
      intro={intro}
    />
  );
}

/* ==========================================================================
   2. ClickSpark Global Overlay Island (`data-rb-click-spark`)
   ========================================================================== */

function GlobalClickSpark({
  sparkColor,
  sparkCount,
  sparkRadius,
  sparkSize,
  sparkWidth,
  duration,
  shape,
  easing,
  extraScale,
  glow
}) {
  const sparkRef = useRef(null);

  useEffect(() => {
    let lastPressTime = -1e9;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      lastPressTime = performance.now();
      lastX = event.clientX;
      lastY = event.clientY;
      sparkRef.current?.spark(event.clientX, event.clientY);
    };

    const onClick = event => {
      if (event.detail === 0 && event.target instanceof Element) {
        const rect = event.target.getBoundingClientRect();
        sparkRef.current?.spark(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return;
      }
      const recent =
        performance.now() - lastPressTime < 700 && Math.hypot(event.clientX - lastX, event.clientY - lastY) < 12;
      if (!recent && (event.clientX || event.clientY)) {
        sparkRef.current?.spark(event.clientX, event.clientY);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('click', onClick, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <ClickSpark
      ref={sparkRef}
      sparkColor={sparkColor}
      sparkCount={sparkCount}
      sparkRadius={sparkRadius}
      sparkSize={sparkSize}
      sparkWidth={sparkWidth}
      duration={duration}
      shape={shape}
      easing={easing}
      extraScale={extraScale}
      glow={glow}
      style={{ pointerEvents: 'none', width: '100%', height: '100%' }}
    />
  );
}

function mountClickSpark(el) {
  if (el.dataset.rbMounted) return;

  if (prefersReducedMotion()) {
    el.dataset.rbMounted = 'static';
    return;
  }

  const colors = parseColorList(el.getAttribute('data-spark-color'), ['#FF7A30', '#F5B73B', '#269B6C']);
  const sparkColor = colors.length === 1 ? colors[0] : colors;
  const sparkCount = numAttr(el, 'data-spark-count', 10);
  const sparkRadius = numAttr(el, 'data-spark-radius', 26);
  const sparkSize = numAttr(el, 'data-spark-size', 11);
  const sparkWidth = numAttr(el, 'data-spark-width', 2.2);
  const duration = numAttr(el, 'data-duration', 440);
  const shape = el.getAttribute('data-shape') || 'line';
  const easing = el.getAttribute('data-easing') || 'ease-out';
  const extraScale = numAttr(el, 'data-extra-scale', 1);
  const glow = numAttr(el, 'data-glow', 0.2);

  const overlay = document.createElement('div');
  overlay.className = 'rb-click-spark-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(overlay);
  el.dataset.rbMounted = 'true';

  const root = trackRoot(overlay);
  root.render(
    <GlobalClickSpark
      sparkColor={sparkColor}
      sparkCount={sparkCount}
      sparkRadius={sparkRadius}
      sparkSize={sparkSize}
      sparkWidth={sparkWidth}
      duration={duration}
      shape={shape}
      easing={easing}
      extraScale={extraScale}
      glow={glow}
    />
  );

  cleanupHandlers.add(() => {
    overlay.remove();
  });
}

/* ==========================================================================
   3. BlurText Island (`data-rb-blur-text`)
   ========================================================================== */

function mountBlurText(el) {
  if (el.dataset.rbMounted) return;

  if (prefersReducedMotion()) {
    el.dataset.rbMounted = 'static';
    return;
  }

  const rawText = el.getAttribute('data-text') || el.textContent || '';
  const text = rawText.replace(/\s+/g, ' ').trim();
  if (!text) return;

  const computedAlign = window.getComputedStyle(el).textAlign;
  const alignClass =
    computedAlign === 'center'
      ? ' rb-blur-text--center'
      : computedAlign === 'right' || computedAlign === 'end'
        ? ' rb-blur-text--right'
        : '';

  const delay = numAttr(el, 'data-delay', 70);
  const animateBy = el.getAttribute('data-animate-by') || 'words';
  const direction = el.getAttribute('data-direction') || 'top';
  const stepDuration = numAttr(el, 'data-step-duration', 0.35);
  const blur = numAttr(el, 'data-blur', 8);
  const distance = numAttr(el, 'data-distance', 24);
  const trigger = el.getAttribute('data-trigger') || 'load';
  const effect = el.getAttribute('data-effect') || 'blur';

  const host = document.createElement('span');
  host.className = 'rb-blur-host';
  el.textContent = '';
  el.appendChild(host);
  el.dataset.rbMounted = 'true';

  const root = trackRoot(host);
  root.render(
    <BlurText
      text={text}
      delay={delay}
      animateBy={animateBy}
      direction={direction}
      stepDuration={stepDuration}
      blur={blur}
      distance={distance}
      trigger={trigger}
      effect={effect}
      className={`rb-blur-text${alignClass}`}
    />
  );
}

/* ==========================================================================
   4. SpotlightCard Non-Invasive Overlay Island (`data-rb-spotlight`)
   ========================================================================== */

function mountSpotlight(el) {
  if (el.dataset.rbMounted) return;

  if (prefersReducedMotion()) {
    el.dataset.rbMounted = 'static';
    return;
  }

  const rawIntensity = el.getAttribute('data-intensity');
  const explicitIntensity = rawIntensity != null && rawIntensity.trim() !== '' ? Number.parseFloat(rawIntensity) : undefined;
  const { color, intensity } = normalizeSpotlightColor(
    el.getAttribute('data-spotlight-color'),
    Number.isFinite(explicitIntensity) ? explicitIntensity : undefined
  );

  const spotlightSize = numAttr(el, 'data-spotlight-size', 300);
  const softness = numAttr(el, 'data-softness', 0.78);
  const borderGlow = numAttr(el, 'data-border-glow', 0.55);
  const proximity = Math.max(1, numAttr(el, 'data-proximity', 96));
  const smoothing = numAttr(el, 'data-smoothing', 0.28);
  const shape = el.getAttribute('data-shape') || 'circle';
  const flare = boolAttr(el, 'data-flare', false);

  const overlay = document.createElement('div');
  overlay.className = 'rb-spotlight-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  el.appendChild(overlay);
  el.dataset.rbMounted = 'true';

  const root = trackRoot(overlay);
  root.render(
    <SpotlightCard
      spotlightColor={color}
      intensity={intensity}
      spotlightSize={spotlightSize}
      softness={softness}
      borderGlow={borderGlow}
      proximity={proximity}
      smoothing={smoothing}
      shape={shape}
      flare={flare}
      theme="dark"
    />
  );
}

/* ==========================================================================
   5. TiltedCard Island (`data-rb-tilted`)
   ========================================================================== */

function mountTilted(el) {
  if (el.dataset.rbMounted) return;

  const existingImg = el.querySelector('img');
  const src = el.getAttribute('data-src') || existingImg?.getAttribute('src') || '';
  const alt = el.getAttribute('data-alt') || existingImg?.getAttribute('alt') || '';
  if (!src) return;

  if (prefersReducedMotion()) {
    if (!existingImg) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = alt;
      img.className = 'rb-tilted-fallback-img';
      el.appendChild(img);
    }
    el.dataset.rbMounted = 'static';
    return;
  }

  const computedRadius = Number.parseFloat(window.getComputedStyle(el).borderRadius);
  const radius = numAttr(el, 'data-radius', Number.isFinite(computedRadius) && computedRadius > 0 ? computedRadius : 24);
  const maxTilt = numAttr(el, 'data-max-tilt', 10);
  const scaleOnHover = numAttr(el, 'data-scale', 1.03);
  const glare = numAttr(el, 'data-glare', 0.42);
  const glareColor = el.getAttribute('data-glare-color') || '#FFF7EB';
  const shadow = numAttr(el, 'data-shadow', 0.3);
  const perspective = numAttr(el, 'data-perspective', 900);
  const smoothness = numAttr(el, 'data-smoothness', 0.62);
  const caption = el.getAttribute('data-caption') || '';

  const host = document.createElement('div');
  host.className = 'rb-tilted-host';
  el.textContent = '';
  el.appendChild(host);
  el.dataset.rbMounted = 'true';

  const root = trackRoot(host);
  root.render(
    <TiltedCard
      imageSrc={src}
      altText={alt}
      captionText={caption}
      showTooltip={Boolean(caption)}
      containerWidth="100%"
      containerHeight="100%"
      imageWidth="100%"
      imageHeight="100%"
      rotateAmplitude={maxTilt}
      scaleOnHover={scaleOnHover}
      glare={glare}
      glareColor={glareColor}
      shadow={shadow}
      radius={radius}
      perspective={perspective}
      smoothness={smoothness}
      intro={false}
    />
  );
}

/* ==========================================================================
   6. Magnet Island (`data-rb-magnet`)
   ========================================================================== */

function mountMagnet(el) {
  if (el.dataset.rbMounted) return;

  if (prefersReducedMotion()) {
    el.dataset.rbMounted = 'static';
    return;
  }

  const padding = numAttr(el, 'data-padding', 64);
  const strength = numAttr(el, 'data-strength', numAttr(el, 'data-magnet-strength', 4));
  const maxOffset = numAttr(el, 'data-max-offset', 12);
  const tilt = numAttr(el, 'data-tilt', 0);
  const scale = numAttr(el, 'data-scale', 1);

  const isDirectInteractive = el.matches('button, a, input, select, textarea');
  el.dataset.rbMounted = 'true';

  if (isDirectInteractive && el.parentNode) {
    const wrapper = document.createElement('span');
    wrapper.className = 'rb-magnet-wrapper';
    el.parentNode.insertBefore(wrapper, el);
    const nodes = [el];
    const root = trackRoot(wrapper);
    root.render(
      <Magnet padding={padding} magnetStrength={strength} maxOffset={maxOffset} tilt={tilt} scale={scale}>
        <DomSlot nodes={nodes} />
      </Magnet>
    );
    return;
  }

  const originalNodes = Array.from(el.childNodes);
  const host = document.createElement('span');
  host.className = 'rb-magnet-wrapper';
  el.appendChild(host);

  const root = trackRoot(host);
  root.render(
    <Magnet padding={padding} magnetStrength={strength} maxOffset={maxOffset} tilt={tilt} scale={scale}>
      <DomSlot nodes={originalNodes} />
    </Magnet>
  );
}

/* ==========================================================================
   7. StarBorder Non-Invasive Overlay Island (`data-rb-star-border`)
   ========================================================================== */

function mountStarBorder(el) {
  if (el.dataset.rbMounted) return;

  if (prefersReducedMotion()) {
    el.dataset.rbMounted = 'static';
    return;
  }

  const color = el.getAttribute('data-color') || '#34D399';
  const trailColor = el.getAttribute('data-trail-color') || '#FBBF24';
  const duration = parseDurationSeconds(el, 'data-speed', parseDurationSeconds(el, 'data-duration', 5));
  const thickness = numAttr(el, 'data-thickness', 1.6);
  const stars = numAttr(el, 'data-stars', 2);
  const glow = numAttr(el, 'data-glow', 0.72);
  const trailLength = numAttr(el, 'data-trail-length', 0.34);
  const sparkle = boolAttr(el, 'data-sparkle', false);
  const hover = el.getAttribute('data-hover') || 'lap';
  const theme = el.getAttribute('data-theme') || 'dark';

  const computedRadius = Number.parseFloat(window.getComputedStyle(el).borderRadius);
  const radius = numAttr(el, 'data-radius', Number.isFinite(computedRadius) && computedRadius > 0 ? computedRadius : 14);

  const host = document.createElement('span');
  host.className = 'rb-star-border-host';
  host.setAttribute('aria-hidden', 'true');
  el.appendChild(host);
  el.dataset.rbMounted = 'true';

  const root = trackRoot(host);
  root.render(
    <StarBorder
      as="span"
      color={color}
      trailColor={trailColor}
      duration={duration}
      thickness={thickness}
      radius={radius}
      stars={stars}
      glow={glow}
      trailLength={trailLength}
      sparkle={sparkle}
      hover={hover}
      clickPulse={true}
      theme={theme}
      backgroundColor="transparent"
      borderColor="transparent"
    />
  );

  // Forward pointer & focus cues to StarBorder's internal root so hover laps & click pulses trigger naturally
  const forwardEvent = type => event => {
    const inner = host.firstElementChild;
    if (!inner || event.target === inner) return;
    if (type === 'pointerdown' || type === 'pointerenter' || type === 'pointerleave') {
      inner.dispatchEvent(
        new PointerEvent(type, {
          bubbles: false,
          clientX: event.clientX,
          clientY: event.clientY,
          button: event.button,
          pointerType: event.pointerType
        })
      );
    }
  };

  const onEnter = forwardEvent('pointerenter');
  const onLeave = forwardEvent('pointerleave');
  const onDown = forwardEvent('pointerdown');
  el.addEventListener('pointerenter', onEnter);
  el.addEventListener('pointerleave', onLeave);
  el.addEventListener('pointerdown', onDown);

  cleanupHandlers.add(() => {
    el.removeEventListener('pointerenter', onEnter);
    el.removeEventListener('pointerleave', onLeave);
    el.removeEventListener('pointerdown', onDown);
  });
}

/* ==========================================================================
   8. SunlitClayScene, SecondOrderClayScene & SystemsClayScene (`data-rb-clay-scene`)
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

  if (mode === 'first-principles-part-2') {
    return <FirstPrinciplesPart2ClayScene key="first-principles-part-2" fallbackSrc={src} alt={alt} interactive={interactive} />;
  }
  if (mode === 'second-order-part-2') {
    return <SecondOrderPart2ClayScene key="second-order-part-2" fallbackSrc={src} alt={alt} interactive={interactive} />;
  }
  if (mode === 'second-order') {
    return <SecondOrderClayScene key="second-order" fallbackSrc={src} alt={alt} interactive={interactive} />;
  }
  if (mode === 'systems-thinking-part-2') {
    return <SystemsPart2ClayScene key="systems-thinking-part-2" fallbackSrc={src} alt={alt} interactive={interactive} />;
  }
  if (mode === 'systems-thinking') {
    return <SystemsClayScene key="systems-thinking" fallbackSrc={src} alt={alt} interactive={interactive} />;
  }
  if (mode === 'game-theory-part-2') {
    return <GameTheoryPart2ClayScene key="game-theory-part-2" fallbackSrc={src} alt={alt} interactive={interactive} />;
  }
  if (mode === 'game-theory') {
    return <GameTheoryClayScene key="game-theory" fallbackSrc={src} alt={alt} interactive={interactive} />;
  }
  if (mode === 'apply-compass') {
    return <ApplyCompassClayScene key="apply-compass" fallbackSrc={src} alt={alt} interactive={interactive} />;
  }
  return <SunlitClayScene key="first-principles" fallbackSrc={src} alt={alt} interactive={interactive} />;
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

  scope.querySelectorAll('[data-rb-aurora]').forEach(mountAurora);
  scope.querySelectorAll('[data-rb-click-spark]').forEach(mountClickSpark);
  scope.querySelectorAll('[data-rb-blur-text]').forEach(mountBlurText);
  scope.querySelectorAll('[data-rb-spotlight]').forEach(mountSpotlight);
  scope.querySelectorAll('[data-rb-tilted]').forEach(mountTilted);
  scope.querySelectorAll('[data-rb-magnet]').forEach(mountMagnet);
  scope.querySelectorAll('[data-rb-star-border]').forEach(mountStarBorder);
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
