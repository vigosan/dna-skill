import { AsciiFingerprint } from "@/components/dna/ascii-fingerprint";
import { delay } from "@/components/motion/delay";
import { AnalyzeForm } from "./analyze-form";

const EXAMPLE_LOG = [
  ["scanning", "12 public repositories"],
  ["dep:vitest", "4 repos"],
  ["archetype", "The Product Architect"],
];

export function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20 lg:px-10">
      <div>
        <p style={delay(0)} className="enter font-mono text-sm text-muted">
          $ dna --reveal
        </p>
        <h1
          style={delay(80)}
          className="enter mt-6 text-[52px] leading-[0.95] font-semibold tracking-[-0.045em] sm:text-7xl"
        >
          Every developer
          <br />
          is a skill.
        </h1>
        <p style={delay(160)} className="enter mt-6 text-lg text-muted">
          Turn your GitHub into AI agent skills.
        </p>
        <div style={delay(240)} className="enter mt-10">
          <AnalyzeForm />
        </div>
      </div>

      <figure style={delay(120)} className="enter">
        <AsciiFingerprint
          seed="dna:hero"
          cols={72}
          rows={36}
          lobes={3}
          animated
          interactive
          label="Animated ASCII DNA fingerprint"
          className="w-full"
        />
        <figcaption className="mt-6 space-y-1 font-mono text-xs text-muted">
          {EXAMPLE_LOG.map(([key, value]) => (
            <p key={key} className="flex justify-between gap-4">
              <span>&gt; {key}</span>
              <span className="text-text">{value}</span>
            </p>
          ))}
          <p className="pt-2 text-[11px] uppercase tracking-wider">example output · fictional</p>
        </figcaption>
      </figure>
    </section>
  );
}
