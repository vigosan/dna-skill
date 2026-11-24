"use client";

import { useEffect, useMemo, useRef } from "react";
import { createFingerprint, type FingerprintOptions } from "@/features/fingerprint/fingerprint";

interface DnaFingerprintProps extends FingerprintOptions {
  seed: string;
  label: string;
  interactive?: boolean;
  className?: string;
}

const MAX_TWIST_DEGREES = 14;

export function DnaFingerprint({
  seed,
  label,
  interactive = false,
  className,
  rings: ringCount,
  samples,
  size: viewSize,
  lobes,
}: DnaFingerprintProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { size, rings } = useMemo(
    () => createFingerprint(seed, { rings: ringCount, samples, size: viewSize, lobes }),
    [seed, ringCount, samples, viewSize, lobes],
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!interactive || !svg || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onPointerMove = (event: PointerEvent) => {
      const box = svg.getBoundingClientRect();
      const dx = (event.clientX - (box.left + box.width / 2)) / window.innerWidth;
      const dy = (event.clientY - (box.top + box.height / 2)) / window.innerHeight;
      const twist = Math.max(-1, Math.min(1, dx - dy)) * MAX_TWIST_DEGREES;
      svg.style.setProperty("--twist", `${twist.toFixed(2)}deg`);
    };

    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [interactive]);

  return (
    <svg
      ref={svgRef}
      role="img"
      aria-label={label}
      data-testid="dna-fingerprint"
      viewBox={`0 0 ${size} ${size}`}
      className={className}
    >
      {rings.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          className="stroke-fp-stroke"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          style={{
            transformBox: "view-box",
            transformOrigin: "50% 50%",
            transform: `rotate(calc(var(--twist, 0deg) * ${(1 - i / rings.length).toFixed(3)}))`,
            transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      ))}
    </svg>
  );
}
