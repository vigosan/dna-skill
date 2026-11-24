import { DnaFingerprint } from "@/components/dna/dna-fingerprint";
import { ExampleBadge } from "@/components/ui/example-badge";
import { EXAMPLE_CARDS } from "@/config/examples";
import { delay } from "@/components/motion/delay";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "./section-heading";

export function ExampleCards() {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-4 py-24 sm:px-6 lg:px-10">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Share" title="A card that’s yours alone.">
            Each fingerprint comes from its DNA version, so no two developers get the same one. Published cards will
            appear here once developers choose to share them.
          </SectionHeading>
          <ExampleBadge>Examples · fictional developers</ExampleBadge>
        </div>

        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {EXAMPLE_CARDS.map((card, i) => (
            <li
              key={card.username}
              data-reveal-item
              style={delay([200, 280, 340][i])}
              className="group relative flex aspect-[1200/675] flex-col justify-between overflow-hidden rounded-card border border-border bg-bg p-5 transition-[border-color] duration-300 hover:border-muted/60"
            >
              <DnaFingerprint
                seed={card.seed}
                lobes={card.lobes}
                rings={22}
                label={`Example fingerprint for @${card.username}`}
                className="absolute -right-10 top-1/2 size-[78%] -translate-y-1/2 transition-[rotate,scale] duration-700 ease-(--ease-out) group-hover:scale-105 group-hover:rotate-12"
              />
              <span className="relative text-sm font-bold">devdna.</span>
              <div className="relative">
                <p className="font-mono text-xs text-muted">@{card.username}</p>
                <p className="mt-1 text-lg font-bold tracking-tight">{card.archetype}</p>
                <p className="mt-1 text-xs text-muted">{card.technologies.join(" · ")}</p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
