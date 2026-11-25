"use client";

import { useEffect, useMemo, useRef } from "react";
import { useInView } from "@/components/motion/use-in-view";
import { ASCII_RAMP, asciiFingerprint } from "@/features/fingerprint/ascii";

interface AsciiFingerprintProps {
  seed: string;
  label: string;
  cols: number;
  rows: number;
  lobes?: number;
  animated?: boolean;
  interactive?: boolean;
  className?: string;
}

const FRAME_MS = 40;
const REVEAL_START_MS = 150;
const REVEAL_SPREAD_MS = 1100;
const REVEAL_JITTER_MS = 300;
const SHIMMER_RATE = 0.01;
const POINTER_RADIUS = 7;

export function AsciiFingerprint({
  seed,
  label,
  cols,
  rows,
  lobes,
  animated = false,
  interactive = false,
  className,
}: AsciiFingerprintProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLPreElement>(null);
  const target = useMemo(() => asciiFingerprint(seed, { cols, rows, lobes }), [seed, cols, rows, lobes]);

  useInView(rootRef, { once: false });

  useEffect(() => {
    const root = rootRef.current;
    const art = artRef.current;
    if (!animated || !root || !art) return;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.setAttribute("data-ready", "");
      return;
    }

    const revealAt = target.map((row, r) =>
      row.split("").map((_, c) => {
        const x = (c + 0.5 - cols / 2) * 0.5;
        const y = r + 0.5 - rows / 2;
        const distance = Math.hypot(x, y) / Math.hypot(cols / 4, rows / 2);
        return REVEAL_START_MS + distance * REVEAL_SPREAD_MS + Math.random() * REVEAL_JITTER_MS;
      }),
    );

    let pointer: { col: number; row: number } | null = null;
    let frame = 0;
    let last = 0;
    const start = performance.now();

    const draw = (elapsed: number) => {
      art.textContent = target
        .map((row, r) =>
          row
            .split("")
            .map((char, c) => glyphAt(char, elapsed < revealAt[r][c], pointerInfluence(pointer, r, c)))
            .join(""),
        )
        .join("\n");
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (root.hasAttribute("data-offscreen") || now - last < FRAME_MS) return;
      last = now;
      draw(now - start);
    };

    const onPointerMove = (event: PointerEvent) => {
      const box = art.getBoundingClientRect();
      pointer = {
        col: ((event.clientX - box.left) / box.width) * cols,
        row: ((event.clientY - box.top) / box.height) * rows,
      };
    };
    const onPointerLeave = () => {
      pointer = null;
    };

    draw(0);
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
      art.textContent = target.join("\n");
    };
  }, [animated, interactive, target, cols, rows]);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={label}
      data-testid="ascii-fingerprint"
      data-animated={animated || undefined}
      className={`ascii-fingerprint @container ${className ?? ""}`}
    >
      <pre
        ref={artRef}
        aria-hidden="true"
        data-testid="ascii-art"
        className="select-none font-mono leading-[1.2] text-text/85"
        style={{ fontSize: `calc(100cqw / ${cols * 0.6})` }}
        dangerouslySetInnerHTML={{ __html: target.join("\n") }}
      />
    </div>
  );
}

function pointerInfluence(pointer: { col: number; row: number } | null, row: number, col: number) {
  if (!pointer) return 0;
  const distance = Math.hypot((col - pointer.col) * 0.5, row - pointer.row);
  return Math.max(0, 1 - distance / POINTER_RADIUS);
}

function glyphAt(char: string, hidden: boolean, influence: number) {
  if (hidden) {
    if (char !== " ") return randomGlyph(1);
    return Math.random() < 0.06 ? randomGlyph(0.3) : " ";
  }
  if (influence > 0 && Math.random() < influence * 0.7) {
    return randomGlyph(1, 0.4 + influence * 0.6);
  }
  if (char !== " " && Math.random() < SHIMMER_RATE) {
    const index = ASCII_RAMP.indexOf(char);
    const shifted = Math.min(ASCII_RAMP.length - 1, Math.max(1, index + (Math.random() < 0.5 ? -1 : 1)));
    return ASCII_RAMP[shifted];
  }
  return char;
}

function randomGlyph(maxShare: number, minShare = 0.1) {
  const min = Math.max(1, Math.floor(minShare * (ASCII_RAMP.length - 1)));
  const max = Math.max(min, Math.ceil(maxShare * (ASCII_RAMP.length - 1)));
  return ASCII_RAMP[min + Math.floor(Math.random() * (max - min + 1))];
}
