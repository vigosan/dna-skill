import { AsciiHelix } from "@/components/dna/ascii-helix";
import { delay } from "@/components/motion/delay";
import { AnalyzeForm } from "./analyze-form";

export function Hero() {
  return (
    <section className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center px-4 py-16 sm:px-6 lg:px-10">
      <p style={delay(0)} className="enter font-mono text-sm text-muted">
        $ dna --reveal
      </p>
      <h1
        style={delay(80)}
        className="enter mt-6 max-w-[14ch] text-[52px] leading-[0.95] font-semibold tracking-[-0.045em] sm:text-7xl lg:max-w-none"
      >
        Every developer is a skill.
      </h1>
      <p style={delay(160)} className="enter mt-6 text-lg text-muted">
        Turn your GitHub into AI agent skills.
      </p>
      <div style={delay(240)} className="enter mt-10">
        <AnalyzeForm />
      </div>
      <AsciiHelix
        seed="dna:hero"
        cols={160}
        rows={46}
        animated
        interactive
        label="Rotating ASCII DNA double helix"
        className="mt-16 w-full"
      />
    </section>
  );
}
