"use client";

import { useEffect, useMemo, useRef } from "react";
import { useInView } from "@/components/motion/use-in-view";
import { ASCII_RAMP, helixFrame } from "@/features/helix/helix";

interface AsciiHelixProps {
  seed: string;
  label: string;
  cols: number;
  rows: number;
  animated?: boolean;
  interactive?: boolean;
  className?: string;
}

const FRAME_MS = 40;
const BASE_SPEED = 0.45;
const POINTER_SPEED = 1.8;
const SPEED_SMOOTHING = 0.06;
const REVEAL_START_MS = 100;
const REVEAL_SPREAD_MS = 1200;
const REVEAL_JITTER_MS = 250;

export function AsciiHelix({ seed, label, cols, rows, animated = false, interactive = false, className }: AsciiHelixProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLPreElement>(null);
  const still = useMemo(() => helixFrame(seed, { cols, rows, angle: 0 }).join("\n"), [seed, cols, rows]);

  useInView(rootRef, { once: false });

  useEffect(() => {
    const root = rootRef.current;
    const art = artRef.current;
    if (!animated || !root || !art) return;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.setAttribute("data-ready", "");
      return;
    }

    const revealAt = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => {
        const distance = Math.hypot((c - cols / 2) / cols, (r - rows / 2) / rows) / Math.SQRT1_2;
        return REVEAL_START_MS + distance * REVEAL_SPREAD_MS + Math.random() * REVEAL_JITTER_MS;
      }),
    );

    let angle = 0;
    let speed = BASE_SPEED;
    let targetSpeed = BASE_SPEED;
    let frame = 0;
    let last = performance.now();
    let elapsed = 0;

    const draw = () => {
      art.textContent = helixFrame(seed, { cols, rows, angle })
        .map((row, r) =>
          row
            .split("")
            .map((char, c) => (elapsed < revealAt[r][c] ? noise(char) : char))
            .join(""),
        )
        .join("\n");
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = now - last;
      if (root.hasAttribute("data-offscreen") || delta < FRAME_MS) return;
      last = now;
      elapsed += delta;
      speed += (targetSpeed - speed) * SPEED_SMOOTHING;
      angle += speed * (delta / 1000);
      draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      const offset = (event.clientX / window.innerWidth) * 2 - 1;
      targetSpeed = BASE_SPEED + offset * POINTER_SPEED;
    };
    const onPointerLeave = () => {
      targetSpeed = BASE_SPEED;
    };

    draw();
    root.setAttribute("data-ready", "");
    frame = requestAnimationFrame(tick);
    if (interactive) {
      window.addEventListener("pointermove", onPointerMove);
      document.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      art.textContent = still;
    };
  }, [animated, interactive, seed, cols, rows, still]);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={label}
      data-testid="ascii-helix"
      data-animated={animated || undefined}
      className={`ascii-art @container ${className ?? ""}`}
    >
      <pre
        ref={artRef}
        aria-hidden="true"
        data-testid="ascii-art"
        className="select-none font-mono leading-[1.2] text-text/85"
        style={{ fontSize: `calc(100cqw / ${cols * 0.6})` }}
        dangerouslySetInnerHTML={{ __html: still }}
      />
    </div>
  );
}

function noise(char: string) {
  if (char === " ") return Math.random() < 0.05 ? ASCII_RAMP[1 + Math.floor(Math.random() * 2)] : " ";
  return ASCII_RAMP[1 + Math.floor(Math.random() * (ASCII_RAMP.length - 1))];
}
