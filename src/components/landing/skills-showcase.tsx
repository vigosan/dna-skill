import { ArrowDown } from "lucide-react";
import { ExampleBadge } from "@/components/ui/example-badge";
import { EXAMPLE_SKILL } from "@/config/examples";
import { delay } from "@/components/motion/delay";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "./section-heading";

const TRANSFORMS = [
  {
    observed: "*.test.tsx files next to components in 4 repositories",
    instruction: "Co-locate tests next to components as *.test.tsx.",
  },
  {
    observed: "Zod schemas at every API route boundary in 3 repositories",
    instruction: "Validate request input at the boundary with a schema.",
  },
];

function lineTone(line: string) {
  if (line.startsWith("#")) return "text-text font-semibold";
  if (line.startsWith("---") || /^[a-z-]+:/.test(line) || line.startsWith("  ")) return "text-text/80";
  return "text-muted";
}

export function SkillsShowcase() {
  return (
    <section id="skills" className="mx-auto w-full max-w-[1280px] scroll-mt-8 px-4 py-24 sm:px-6 lg:px-10">
      <Reveal>
        <SectionHeading eyebrow="Agent Skills" title="Your practices, written as instructions your agent follows.">
          Skills describe what to do, not who you are. Your project’s own conventions always come first.
        </SectionHeading>

        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="flex flex-col gap-4">
            {TRANSFORMS.map((t, i) => (
              <div key={t.instruction} data-reveal-item style={delay(200 + i * 70)} className="rounded-card border border-border p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Observed</p>
                <p className="mt-1.5 text-[15px] text-muted">{t.observed}</p>
                <ArrowDown aria-hidden className="my-3 size-4 text-muted" />
                <p className="font-mono text-[11px] uppercase tracking-wider text-text">Instruction</p>
                <p className="mt-1.5 text-[15px]">{t.instruction}</p>
              </div>
            ))}
            <div data-reveal-item style={delay(340)} className="rounded-card border border-border bg-surface p-5">
              <p className="text-sm font-semibold">Install in Claude Code</p>
              <pre className="mt-3 overflow-x-auto font-mono text-[13px] text-muted">
                <code>unzip devdna-skills.zip -d ~/.claude/skills/</code>
              </pre>
              <p className="mt-3 text-sm text-muted">
                Follows the open{" "}
                <a href="https://agentskills.io" className="text-text underline decoration-muted/50 underline-offset-4 transition-[text-decoration-color] hover:decoration-text">
                  Agent Skills
                </a>{" "}
                format. Install steps for other agents ship inside the package.
              </p>
            </div>
          </div>

          <figure data-reveal-item style={delay(240)} className="overflow-hidden rounded-card border border-border bg-surface">
            <figcaption className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
              <span className="font-mono text-sm text-text">frontend-react / SKILL.md</span>
              <ExampleBadge>Example</ExampleBadge>
            </figcaption>
            <pre data-testid="skill-preview" className="overflow-x-auto p-5 font-mono text-[13px] leading-6 sm:p-6">
              {EXAMPLE_SKILL.split("\n").map((line, i) => (
                <span key={i} data-reveal-item style={delay(420 + i * 35)} className={`block min-h-6 ${lineTone(line)}`}>
                  {line}
                </span>
              ))}
            </pre>
          </figure>
        </div>
      </Reveal>
    </section>
  );
}
