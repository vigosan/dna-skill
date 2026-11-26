import { HelixCanvas } from "@/components/dna/helix-canvas";
import { delay } from "@/components/motion/delay";
import { SOURCE_URL } from "@/config/site";
import { CommandLine } from "./command-line";

export function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 lg:px-10">
      <div>
        <p data-testid="coming-soon" style={delay(0)} className="enter font-mono text-xs text-muted">
          coming soon
        </p>
        <h1 style={delay(40)} className="enter mt-4 text-5xl leading-[1.02] font-semibold tracking-[-0.03em] sm:text-[64px]">
          Every developer
          <br />
          is a skill.
        </h1>
        <p style={delay(80)} className="enter mt-5 max-w-[34ch] text-lg text-muted">
          Turn how you work — and who you are — into a skill any agent can use.
        </p>
        <div style={delay(160)} className="enter mt-10">
          <a
            href={SOURCE_URL}
            data-testid="follow-github"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-text px-5 text-sm font-medium text-bg transition-[scale,opacity] duration-150 ease-(--ease-out) outline-offset-4 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-text active:scale-[0.97]"
          >
            Follow on GitHub
            <span aria-hidden>↗</span>
          </a>
          <p className="mt-3 text-sm text-muted">Star or watch to hear when it ships. Open source.</p>
        </div>
        <div style={delay(240)} className="enter mt-14 max-w-[440px] border-t border-border pt-6">
          <p data-testid="commands-soon" className="font-mono text-xs text-muted">
            arriving in your terminal
          </p>
          <div className="mt-4 space-y-2">
            <CommandLine comment="from your machine" command="npx getdna" soon />
            <CommandLine comment="nothing to install" command="ssh dna.vicent.io" soon />
          </div>
        </div>
      </div>
      <HelixCanvas
        seed="dna:hero"
        label="DNA double helix that scatters under your cursor and zips itself back together"
        className="mx-auto aspect-[4/3] w-full lg:-ml-[12%] lg:w-[136%] lg:max-w-none"
      />
    </section>
  );
}
