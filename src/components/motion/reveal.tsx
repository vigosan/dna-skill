"use client";

import { useRef, type ReactNode } from "react";
import { useInView } from "./use-in-view";

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useInView(ref, { once: true });
  return (
    <div ref={ref} data-reveal className={className}>
      {children}
    </div>
  );
}
