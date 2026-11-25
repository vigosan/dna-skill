import { HelixCanvas } from "@/components/dna/helix-canvas";
import { delay } from "@/components/motion/delay";
import { AnalyzeForm } from "./analyze-form";

export function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:px-10">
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
      <HelixCanvas seed="dna:hero" label="DNA double helix that scatters under the cursor" className="mx-auto aspect-[15/16] w-full max-w-[380px]" />
    </section>
  );
}
