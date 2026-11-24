import type { ReactNode } from "react";

export function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-[640px]">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{eyebrow}</p>
      <h2 className="mt-3 text-balance text-3xl font-bold tracking-[-0.03em] sm:text-[40px] sm:leading-[1.1]">{title}</h2>
      {children && <p className="mt-4 text-pretty text-lg text-muted">{children}</p>}
    </div>
  );
}
