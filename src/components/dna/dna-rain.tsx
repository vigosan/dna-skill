"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createRain, stepRain, trailOf, type Drop } from "@/features/rain/rain";

const COLUMN = 30;
const ROW = 20;
const FONT_SIZE = 12;
const HEAD_ALPHA = 0.16;
const TRAIL_ALPHA = 0.06;
const MAX_STEP = 1 / 30;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const motionAllowed = () => !matchMedia(REDUCED_MOTION).matches;

export function DnaRain() {
  const allowed = useSyncExternalStore(subscribeToMotion, motionAllowed, () => false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!allowed || !canvas || !context) return;

    let color = getComputedStyle(canvas).color;
    const font = getComputedStyle(canvas).fontFamily;
    let rows = 0;
    let drops: Drop[] = [];
    let frame = 0;
    let last = performance.now();

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      rows = Math.ceil(height / ROW);
      drops = createRain(Math.ceil(width / COLUMN), rows, Math.random);
    };

    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = color;
      context.font = `${FONT_SIZE}px ${font}`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      drops.forEach((drop) => {
        trailOf(drop).forEach(({ row, glyph, alpha }, k) => {
          if (row < 0 || row > rows) return;
          context.globalAlpha = k === 0 ? HEAD_ALPHA : TRAIL_ALPHA * alpha;
          context.fillText(glyph, drop.column * COLUMN + COLUMN / 2, row * ROW + ROW / 2);
        });
      });
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(MAX_STEP, (now - last) / 1000);
      last = now;
      drops = stepRain(drops, rows, dt, Math.random);
      draw();
    };

    const themeObserver = new MutationObserver(() => {
      color = getComputedStyle(canvas).color;
    });

    resize();
    canvas.setAttribute("data-ready", "");
    window.addEventListener("resize", resize);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      themeObserver.disconnect();
    };
  }, [allowed]);

  if (!allowed) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="dna-rain"
      className="pointer-events-none fixed inset-0 -z-10 size-full font-mono text-text [mask-image:linear-gradient(to_right,rgb(0_0_0/0.2)_0%,rgb(0_0_0/0.2)_42%,black_72%)] max-lg:[mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.2)_0%,rgb(0_0_0/0.2)_55%,black_85%)]"
    />
  );
}
