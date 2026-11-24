import type { ReactNode } from "react";
import { delay } from "@/components/motion/delay";

export function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-[640px]">
      <p data-reveal-item style={delay(0)} className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
        {eyebrow}
      </p>
      <h2 data-reveal-item style={delay(60)} className="mt-3 text-balance text-3xl font-bold tracking-[-0.03em] sm:text-[40px] sm:leading-[1.1]">{title}</h2>
      {children && <p data-reveal-item style={delay(120)} className="mt-4 text-pretty text-lg text-muted">{children}</p>}
    </div>
  );
}
