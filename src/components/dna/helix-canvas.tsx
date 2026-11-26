"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "@/components/motion/use-in-view";
import { complementOf, createParticles, project, type Box } from "@/features/helix/helix";
import { CALM, LOOSE, SNAP, breakHold, brush, settle, type Body, type Vector } from "@/features/helix/physics";
import { appearance, markScale, strandAlpha, type HumanStrand } from "@/features/helix/still";

interface HelixCanvasProps {
  seed: string;
  label: string;
  bases?: string[];
  human?: HumanStrand;
  built?: number;
  className?: string;
}

interface Controls {
  spell: (bases: string[]) => void;
  build: (share: number) => void;
}

const ROTATION_SPEED = 0.32;
const BRUSH_SHARE = 0.12;
const BREAK_FORCE = 1.4;
const SETTLED = 0.5;
const POINTER_DECAY = 10;
const SCATTER_MIN = 40;
const SCATTER_RANGE = 160;
const SPELL_KICK = 90;
const MAX_STEP = 1 / 30;
const BUILD_RATE = 3;
const BUILD_EDGE = 0.06;
const UNBUILT_ALPHA = 0.08;

export function HelixCanvas({ seed, label, bases, human = "drawn", built = 1, className }: HelixCanvasProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<Controls | null>(null);
  const [initialBases] = useState(bases);
  const particles = useMemo(() => createParticles(seed, initialBases), [seed, initialBases]);

  useInView(rootRef, { once: false });

  useEffect(() => {
    if (bases) controlsRef.current?.spell(bases);
  }, [bases]);

  const builtRef = useRef(built);
  useEffect(() => {
    builtRef.current = built;
    controlsRef.current?.build(built);
  }, [built]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!root || !canvas || !context) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box: Box = { width: root.clientWidth, height: root.clientHeight };
    let scale = markScale(box);
    const glyphs = particles.map((particle) => particle.glyph);
    const leftBases = particles.flatMap((particle, i) => (particle.kind === "base" && particle.t < 0.5 ? [i] : []));
    let color = getComputedStyle(root).color;
    const font = getComputedStyle(root).fontFamily;
    let pointer: Vector | null = null;
    let pointerVelocity: Vector = { x: 0, y: 0 };
    let lastMove = 0;
    let angle = 0;
    let shown = builtRef.current;
    let target = builtRef.current;
    let frame = 0;
    let last = performance.now();

    const kick = (body: Body, min: number, range: number): Body => {
      const direction = Math.random() * Math.PI * 2;
      const speed = min + Math.random() * range;
      return { ...body, vx: body.vx + Math.cos(direction) * speed, vy: body.vy + Math.sin(direction) * speed };
    };

    const brokenUntil = particles.map(() => 0);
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
      scale = markScale(box);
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
        const visible = Math.min(1, Math.max(0, (shown - (particle.s + 0.5)) / BUILD_EDGE + 1));
        const { alpha, size } = appearance(particle.kind, home.depth, home.fade, scale);
        context.globalAlpha = alpha * strandAlpha(particle, human) * (UNBUILT_ALPHA + (1 - UNBUILT_ALPHA) * visible);
        if (particle.kind === "base") {
          context.font = `${size.toFixed(1)}px ${font}`;
          context.fillText(glyphs[i], x, y);
          return;
        }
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
      shown += (target - shown) * (1 - Math.exp(-BUILD_RATE * dt));
      const decay = Math.exp(-POINTER_DECAY * dt);
      pointerVelocity = { x: pointerVelocity.x * decay, y: pointerVelocity.y * decay };
      const clock = now / 1000;
      const radius = Math.min(box.width, box.height) * BRUSH_SHARE;
      const speed = Math.hypot(pointerVelocity.x, pointerVelocity.y);
      particles.forEach((particle, i) => {
        const body = bodies[i];
        let force = { x: 0, y: 0 };
        if (pointer) {
          const home = project(particle, angle, box);
          const push = brush({ x: home.x + body.x, y: home.y + body.y }, pointer, pointerVelocity, radius);
          const hold = push.x || push.y ? breakHold(particle.s, speed) : null;
          const gain = particle.weight * (hold === null ? 1 : BREAK_FORCE);
          if (hold !== null) brokenUntil[i] = Math.max(brokenUntil[i], clock + hold);
          force = { x: push.x * gain, y: push.y * gain };
        }
        const broken = clock < brokenUntil[i];
        const snapping = !broken && brokenUntil[i] > 0;
        bodies[i] = settle(body, dt, force, broken ? LOOSE : snapping ? SNAP : CALM);
        if (snapping && Math.hypot(bodies[i].x, bodies[i].y) < SETTLED && Math.hypot(bodies[i].vx, bodies[i].vy) < SETTLED) brokenUntil[i] = 0;
      });
      draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const next = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      const elapsed = (event.timeStamp - lastMove) / 1000;
      if (pointer && elapsed > 0 && elapsed < 0.1) {
        pointerVelocity = {
          x: 0.6 * ((next.x - pointer.x) / elapsed) + 0.4 * pointerVelocity.x,
          y: 0.6 * ((next.y - pointer.y) / elapsed) + 0.4 * pointerVelocity.y,
        };
      }
      pointer = next;
      lastMove = event.timeStamp;
    };
    const onPointerLeave = () => {
      pointer = null;
      pointerVelocity = { x: 0, y: 0 };
    };

    controlsRef.current = {
      spell: (next) => {
        next.forEach((base, rung) => {
          const left = leftBases[rung];
          const right = left + 1;
          if (glyphs[left] === base) return;
          glyphs[left] = base;
          glyphs[right] = complementOf(base);
          if (!still) {
            bodies[left] = kick(bodies[left], SPELL_KICK * 0.5, SPELL_KICK);
            bodies[right] = kick(bodies[right], SPELL_KICK * 0.5, SPELL_KICK);
          }
        });
        if (still) draw();
      },
      build: (share) => {
        target = share;
        if (still) {
          shown = share;
          draw();
        }
      },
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
      canvas.addEventListener("pointercancel", onPointerLeave);
      frame = requestAnimationFrame(tick);
    }

    return () => {
      controlsRef.current = null;
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointercancel", onPointerLeave);
      themeObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, [particles, human]);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={label}
      data-testid="helix"
      className={`relative font-mono text-text ${className ?? ""}`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full touch-pan-y" />
    </div>
  );
}
