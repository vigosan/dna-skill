"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { useInView } from "@/components/motion/use-in-view";
import { createFingerprint, type FingerprintOptions } from "@/features/fingerprint/fingerprint";

interface DnaFingerprintProps extends FingerprintOptions {
  seed: string;
  label: string;
  animated?: boolean;
  interactive?: boolean;
  className?: string;
}

const MAX_TWIST_DEGREES = 16;
const RING_STAGGER_MS = 28;

export function DnaFingerprint({
  seed,
  label,
  animated = false,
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

  useInView(svgRef, { once: false });

  useEffect(() => {
    const svg = svgRef.current;
    if (!interactive || !svg || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const paths = [...svg.querySelectorAll("path")];
    let frame = 0;

    const onPointerMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      const twistAt = () => {
        const box = svg.getBoundingClientRect();
        const dx = (event.clientX - (box.left + box.width / 2)) / window.innerWidth;
        const dy = (event.clientY - (box.top + box.height / 2)) / window.innerHeight;
        return Math.max(-1, Math.min(1, dx - dy)) * MAX_TWIST_DEGREES;
      };
      const apply = () => {
        const twist = twistAt();
        paths.forEach((path, i) => {
          path.style.transform = `rotate(${(twist * (1 - i / paths.length)).toFixed(2)}deg)`;
        });
      };
      frame = requestAnimationFrame(apply);
    };

    window.addEventListener("pointermove", onPointerMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [interactive]);

  return (
    <svg
      ref={svgRef}
      role="img"
      aria-label={label}
      data-testid="dna-fingerprint"
      data-animated={animated || undefined}
      viewBox={`0 0 ${size} ${size}`}
      className={`fp ${className ?? ""}`}
    >
      {rings.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          className="fp-ring stroke-fp-stroke"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          style={
            animated
              ? ({ "--ring-delay": `${i * RING_STAGGER_MS}ms` } as CSSProperties)
              : undefined
          }
        />
      ))}
    </svg>
  );
}
