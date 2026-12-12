'use client';

import { useEffect, useRef } from 'react';

/**
 * "genziitian" drawn as a grid of ring dots, sampled from real text on an offscreen canvas.
 * The dots of the i's are solid lime blocks, and dots near the pointer fill in lime.
 */
const WORD = 'genz\u0131\u0131t\u0131an'; // dotless i, so we can draw our own tittles
const FONT = '700 100px Geist, ui-sans-serif, system-ui, sans-serif';

type Dot = { x: number; y: number; tittle: boolean };

export default function DotWordmark({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = wrap.current;
    const cv = canvas.current;
    if (!host || !cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let dots: Dot[] = [];
    let step = 10;
    let width = 0;
    let height = 0;
    let pointer = { x: -9999, y: -9999 };
    let frame = 0;

    const build = () => {
      width = host.clientWidth;
      if (!width) return;

      // Fit the word to the width.
      const probe = document.createElement('canvas').getContext('2d')!;
      probe.font = FONT;
      const scale = (width * 0.98) / probe.measureText(WORD).width;
      const size = 100 * scale;
      step = Math.max(4, Math.round(size / 26));
      height = Math.ceil(size * 1.18);

      // Render the word twice, with and without the dots on the i's. Grid points covered only by the
      // dotted version are the tittles, which we draw solid lime.
      const sample = (text: string) => {
        const off = document.createElement('canvas');
        off.width = width;
        off.height = height;
        const o = off.getContext('2d', { willReadFrequently: true })!;
        o.font = FONT.replace('100px', `${size}px`);
        o.textAlign = 'center';
        o.fillText(text, width / 2, size * 0.86);
        return o.getImageData(0, 0, width, height).data;
      };
      const dotted = sample('genziitian');
      const plain = sample(WORD);

      dots = [];
      for (let y = step / 2; y < height; y += step) {
        for (let x = step / 2; x < width; x += step) {
          const i = (Math.floor(y) * width + Math.floor(x)) * 4 + 3;
          if (plain[i] > 128) dots.push({ x, y, tittle: false });
          else if (dotted[i] > 128) dots.push({ x, y, tittle: true });
        }
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = width * dpr;
      cv.height = height * dpr;
      cv.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      frame = 0;
      ctx.clearRect(0, 0, width, height);
      const r = step * 0.34;
      const reach = step * 7;
      for (const d of dots) {
        const near = Math.hypot(d.x - pointer.x, d.y - pointer.y) < reach;
        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        if (d.tittle || near) {
          ctx.fillStyle = '#c6f432';
          ctx.fill();
        } else {
          ctx.lineWidth = Math.max(1, step * 0.13);
          ctx.strokeStyle = 'rgba(235, 234, 226, 0.85)';
          ctx.stroke();
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = cv.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onLeave = () => {
      pointer = { x: -9999, y: -9999 };
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const ro = new ResizeObserver(build);
    ro.observe(host);
    // Rebuild once the web font arrives, so the dots follow Geist rather than the fallback.
    document.fonts?.ready.then(build).catch(() => {});
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);
    return () => {
      ro.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={wrap} className={className}>
      <canvas ref={canvas} role="img" aria-label="genziitian" style={{ display: 'block', width: '100%' }} />
    </div>
  );
}
