import Link from "next/link";
import { HelixCanvas } from "@/components/dna/helix-canvas";
import { delay } from "@/components/motion/delay";
import { CommandLine } from "./command-line";

export function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 lg:px-10">
      <div>
        <h1 style={delay(0)} className="enter text-5xl leading-[1.02] font-semibold tracking-[-0.03em] sm:text-[64px]">
          Every developer
          <br />
          is a skill.
        </h1>
        <p style={delay(80)} className="enter mt-5 max-w-[34ch] text-lg text-muted">
          Turn how you work — and who you are — into a skill any agent can use.
        </p>
        <div style={delay(160)} className="enter mt-10 max-w-[440px] space-y-5">
          <CommandLine comment="create your DNA from your machine" command="npx getdna" soon />
          <CommandLine comment="or with nothing to install" command="ssh dna.vicent.io" soon />
        </div>
        <p style={delay(240)} className="enter mt-5 text-sm text-muted">
          Both arrive with the engine. Today you can{" "}
          <Link href="/@vigosan" data-testid="today-link" className="text-text underline-offset-4 hover:underline">
            see a real DNA
          </Link>{" "}
          and install it by hand.
        </p>
        <p data-testid="privacy-line" style={delay(320)} className="enter mt-3 text-sm text-muted">
          Runs on your machine. Read-only. You see everything before it leaves.{" "}
          <Link href="/privacy" data-testid="privacy-link" className="text-text underline-offset-4 hover:underline">
            Privacy
          </Link>
        </p>
      </div>
      <HelixCanvas
        seed="dna:hero"
        label="DNA double helix that scatters under your cursor and zips itself back together"
        className="mx-auto aspect-[4/3] w-full lg:-ml-[12%] lg:w-[136%] lg:max-w-none"
      />
    </section>
  );
}
