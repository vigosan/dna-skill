const STEPS = [
  ["01", "Read", "Your public repos and the rules you already wrote for your agents."],
  ["02", "Ask", "Five questions about what code can't show."],
  ["03", "Install", "Skills any agent can use. Share them if you want."],
];

export function Steps() {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-10">
      <ol className="grid gap-6 py-12 text-[15px] sm:grid-cols-3">
        {STEPS.map(([number, title, body]) => (
          <li key={number}>
            <span className="font-mono text-xs text-muted">{number}</span>
            <p className="mt-2 font-medium text-text">{title}</p>
            <p className="mt-1 text-muted">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
