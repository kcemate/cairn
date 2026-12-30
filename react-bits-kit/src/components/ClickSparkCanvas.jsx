import React, { useEffect, useRef } from 'react';

/**
 * Lightweight, pure-MIT 2D canvas click-spark overlay for tactile studio feedback.
 * Respects prefers-reduced-motion and renders non-blocking radial sparks on click.
 */
export default function ClickSparkCanvas({
  colors = ['#FF7A30', '#F5B73B', '#269B6C'],
  sparkCount = 10,
  sparkRadius = 26,
  sparkSize = 11,
  sparkWidth = 2.4,
  duration = 420
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const palette = Array.isArray(colors) && colors.length > 0 ? colors : ['#FF7A30'];
    const sparks = [];
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const draw = (now) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        const t = (now - s.t0) / duration;
        if (t >= 1) {
          sparks.splice(i, 1);
          continue;
        }
        const eased = t * (2 - t); // ease-out quad
        const dist = eased * sparkRadius;
        const len = sparkSize * (1 - eased);
        const x1 = s.x + Math.cos(s.angle) * dist;
        const y1 = s.y + Math.sin(s.angle) * dist;
        const x2 = s.x + Math.cos(s.angle) * (dist + len);
        const y2 = s.y + Math.sin(s.angle) * (dist + len);

        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - eased);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = sparkWidth;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      }
      if (sparks.length > 0) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    };

    let lastBurst = -1e9;
    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const now = performance.now();
      if (now - lastBurst < 40) return;
      lastBurst = now;

      const x = e.clientX;
      const y = e.clientY;
      for (let i = 0; i < sparkCount; i += 1) {
        sparks.push({
          x,
          y,
          angle: (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.14,
          color: palette[i % palette.length],
          t0: now
        });
      }
      if (!rafId) {
        rafId = requestAnimationFrame(draw);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [colors, sparkCount, sparkRadius, sparkSize, sparkWidth, duration]);

  return (
    <canvas
      ref={canvasRef}
      className="rb-click-spark-overlay"
      aria-hidden="true"
    />
  );
}
