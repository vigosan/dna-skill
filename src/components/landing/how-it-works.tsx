import { delay } from "@/components/motion/delay";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "./section-heading";

const STEPS = [
  {
    title: "Discover",
    body: "We read your public repositories: manifests, configs, workflows, tests and your own commits. Not just star counts.",
  },
  {
    title: "Generate",
    body: "Detected practices become an evidence-backed Developer DNA, then personalized Agent Skills that follow the open standard.",
  },
  {
    title: "Share",
    body: "Publish your profile when you choose to, and install your skills in Claude Code, Codex and compatible agents.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto w-full max-w-[1280px] scroll-mt-8 px-4 py-24 sm:px-6 lg:px-10">
      <Reveal>
        <SectionHeading eyebrow="How it works" title="From commits to skills in three steps." />
        <ol className="mt-12 grid gap-px overflow-hidden rounded-card border border-border bg-border md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} data-reveal-item style={delay([200, 270, 330][i])} className="bg-bg p-6 sm:p-8">
              <span className="font-mono text-sm text-muted">0{i + 1}</span>
              <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-pretty text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
