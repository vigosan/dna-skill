const STEPS = [
  ["01", "Discover", "Reads your public repositories."],
  ["02", "Generate", "Builds your DNA and Agent Skills."],
  ["03", "Share", "Install them in any compatible agent."],
];

export function Steps() {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-10">
      <ol className="grid gap-6 border-t border-border py-10 font-mono text-sm sm:grid-cols-3">
        {STEPS.map(([number, title, body]) => (
          <li key={number}>
            <span className="text-muted">{number}</span> <span className="text-text">{title}</span>
            <p className="mt-1 text-muted">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
