export function ExampleBadge({ children = "Example · fictional data" }: { children?: string }) {
  return (
    <span
      data-testid="example-badge"
      className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted"
    >
      <span aria-hidden className="size-1.5 rounded-full bg-accent" />
      {children}
    </span>
  );
}
