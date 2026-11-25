"use client";

import { useEffect, useMemo, useRef } from "react";
import { useInView } from "@/components/motion/use-in-view";
import { createParticles, project, type Box } from "@/features/helix/helix";
import { repel, settle, type Body, type Vector } from "@/features/helix/physics";

interface HelixCanvasProps {
  seed: string;
  label: string;
  className?: string;
}

const ROTATION_SPEED = 0.32;
const POINTER_RADIUS = 80;
const SCATTER_MIN = 40;
const SCATTER_RANGE = 160;
const MAX_STEP = 1 / 30;

export function HelixCanvas({ seed, label, className }: HelixCanvasProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useMemo(() => createParticles(seed), [seed]);

  useInView(rootRef, { once: false });

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!root || !canvas || !context) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box: Box = { width: root.clientWidth, height: root.clientHeight };
    let color = getComputedStyle(root).color;
    const font = getComputedStyle(root).fontFamily;
    let pointer: Vector | null = null;
    let angle = 0;
    let frame = 0;
    let last = performance.now();

    const bodies: Body[] = particles.map(() => {
      if (still) return { x: 0, y: 0, vx: 0, vy: 0 };
      const direction = Math.random() * Math.PI * 2;
      const distance = SCATTER_MIN + Math.random() * SCATTER_RANGE;
      return { x: Math.cos(direction) * distance, y: Math.sin(direction) * distance, vx: 0, vy: 0 };
    });

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      box.width = root.clientWidth;
      box.height = root.clientHeight;
      canvas.width = box.width * ratio;
      canvas.height = box.height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, box.width, box.height);
      context.fillStyle = color;
      context.textAlign = "center";
      context.textBaseline = "middle";
      particles.forEach((particle, i) => {
        const home = project(particle, angle, box);
        const x = home.x + bodies[i].x;
        const y = home.y + bodies[i].y;
        const alpha = (0.12 + 0.78 * home.depth) * home.fade;
        if (particle.kind === "base") {
          context.globalAlpha = alpha * 0.75;
          context.font = `${(7 + 2 * home.depth).toFixed(1)}px ${font}`;
          context.fillText(particle.glyph, x, y);
          return;
        }
        context.globalAlpha = particle.kind === "strand" ? alpha : alpha * 0.6;
        const size = particle.kind === "strand" ? 0.45 + 0.8 * home.depth : 0.35 + 0.35 * home.depth;
        context.beginPath();
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
      });
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(MAX_STEP, (now - last) / 1000);
      last = now;
      if (root.hasAttribute("data-offscreen")) return;
      angle += ROTATION_SPEED * dt;
      particles.forEach((particle, i) => {
        const home = project(particle, angle, box);
        const body = bodies[i];
        const push = pointer ? repel({ x: home.x + body.x, y: home.y + body.y }, pointer, POINTER_RADIUS) : null;
        const force = push ? { x: push.x * particle.weight, y: push.y * particle.weight } : { x: 0, y: 0 };
        bodies[i] = settle(body, dt, force);
      });
      draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const onPointerLeave = () => {
      pointer = null;
    };
    const themeObserver = new MutationObserver(() => {
      color = getComputedStyle(root).color;
      if (still) draw();
    });
    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw();
    });

    resize();
    draw();
    root.setAttribute("data-ready", "");
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    resizeObserver.observe(root);

    if (!still) {
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerleave", onPointerLeave);
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      themeObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, [particles]);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={label}
      data-testid="helix"
      className={`relative font-mono text-text ${className ?? ""}`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
    </div>
  );
}
