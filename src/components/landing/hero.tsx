import { DnaFingerprint } from "@/components/dna/dna-fingerprint";
import { AnalyzeForm } from "./analyze-form";

export function Hero() {
  return (
    <section className="mx-auto flex w-full max-w-[1280px] flex-col items-center px-4 pt-12 pb-20 text-center sm:px-6 sm:pt-16">
      <DnaFingerprint
        seed="devdna:hero"
        lobes={3}
        interactive
        label="Animated DNA fingerprint"
        className="size-[200px] sm:size-[248px]"
      />
      <p className="mt-8 font-mono text-xs uppercase tracking-[0.18em] text-accent">
        Your developer identity, reimagined
      </p>
      <h1 className="mt-4 text-balance text-[44px] leading-[1.02] font-bold tracking-[-0.035em] sm:text-7xl">
        Every developer is a skill.
      </h1>
      <p className="mt-5 max-w-[560px] text-pretty text-lg text-muted sm:text-xl">
        Discover your developer DNA and turn your coding experience into personalized AI Agent Skills.
      </p>
      <div className="mt-10 w-full">
        <AnalyzeForm />
      </div>
    </section>
  );
}
