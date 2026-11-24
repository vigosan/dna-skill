import { DnaFingerprint } from "@/components/dna/dna-fingerprint";
import { ExampleBadge } from "@/components/ui/example-badge";
import { EXAMPLE_PROFILE as profile } from "@/config/examples";
import { delay } from "@/components/motion/delay";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "./section-heading";

const CONFIDENCE_STYLES = {
  high: "text-text border-text/30",
  medium: "text-text/80 border-border",
  low: "text-muted border-border border-dashed",
} as const;

export function ExampleProfile() {
  return (
    <section id="example" className="mx-auto w-full max-w-[1280px] scroll-mt-8 px-4 py-24 sm:px-6 lg:px-10">
      <Reveal>
        <SectionHeading eyebrow="What you get" title="A Developer DNA you can check line by line.">
          Every trait links back to the repositories it came from. No scores, no invented percentages.
        </SectionHeading>

        <article
          data-reveal-item
          style={delay(200)}
          data-testid="example-profile"
          className="mt-12 overflow-hidden rounded-card border border-border"
          aria-label="Example Developer DNA profile with fictional data"
        >
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3 sm:px-8">
            <p className="font-mono text-sm text-muted">@{profile.username} / Developer DNA</p>
            <ExampleBadge />
          </div>

          <div className="grid gap-10 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:p-12">
            <div className="flex items-center justify-center">
              <DnaFingerprint
                seed={profile.seed}
                lobes={profile.lobes}
                animated
                label={`DNA fingerprint for @${profile.username}`}
                className="w-full max-w-[420px]"
              />
            </div>

            <div className="flex flex-col justify-center">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Developer archetype</p>
              <h3 className="mt-3 text-4xl font-bold tracking-[-0.03em] sm:text-5xl">{profile.archetype}</h3>
              <p className="mt-3 text-xl text-muted">{profile.motto}</p>
              <p className="mt-6 text-lg">{profile.technologies.join(" · ")}</p>

              <div className="mt-8">
                <h4 className="text-sm font-semibold">Why this archetype</h4>
                <ul className="mt-3 space-y-2.5">
                  {profile.reasons.map((reason) => (
                    <li key={reason.criterion} className="flex items-baseline justify-between gap-4 text-[15px]">
                      <span className="text-muted">{reason.criterion}</span>
                      <span className="shrink-0 font-mono text-xs text-muted">{reason.repos} repos</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-border bg-surface p-5 sm:p-8">
            <h4 className="font-semibold">Observed engineering patterns</h4>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {profile.patterns.map((pattern) => (
                <li key={pattern.statement} className="flex items-start justify-between gap-4 text-[15px] text-muted">
                  <span>{pattern.statement}</span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[11px] ${CONFIDENCE_STYLES[pattern.confidence]}`}
                  >
                    {pattern.confidence}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 font-mono text-xs text-muted">
              {profile.reposAnalysed} public repositories analysed · DNA v{profile.dnaVersion} · Limitations listed on every
              real profile
            </p>
          </div>
        </article>
      </Reveal>
    </section>
  );
}
