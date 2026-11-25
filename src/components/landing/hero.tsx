"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { HelixCanvas } from "@/components/dna/helix-canvas";
import { delay } from "@/components/motion/delay";
import { previewJobId } from "@/features/analysis/preview";
import { sequenceFor } from "@/features/helix/helix";
import { AnalyzeForm } from "./analyze-form";

const HERO_SEED = "dna:hero";

export function Hero() {
  const router = useRouter();
  const [sequence, setSequence] = useState("");
  const bases = useMemo(() => sequenceFor(sequence || HERO_SEED), [sequence]);

  return (
    <section className="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:px-10">
      <div>
        <p style={delay(0)} className="enter font-mono text-sm text-muted">
          $ dna --reveal
        </p>
        <h1
          style={delay(80)}
          className="enter mt-5 text-5xl leading-[1.02] font-semibold tracking-[-0.03em] sm:text-[64px]"
        >
          Every developer
          <br />
          is a skill.
        </h1>
        <p style={delay(160)} className="enter mt-5 max-w-[34ch] text-lg text-muted">
          Turn how you work — and who you are — into a skill any agent can use.
        </p>
        <div style={delay(240)} className="enter mt-10">
          <AnalyzeForm onValueChange={setSequence} onReveal={(username) => router.push(`/analysis/${previewJobId(username)}`)} />
        </div>
      </div>
      <HelixCanvas
        seed={HERO_SEED}
        bases={bases}
        label="DNA double helix that spells the username you type and scatters under your cursor"
        className="mx-auto aspect-[15/16] w-full max-w-[380px]"
      />
    </section>
  );
}
