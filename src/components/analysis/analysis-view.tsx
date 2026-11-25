"use client";

import Link from "next/link";
import { useEffect, useMemo, useReducer, useState } from "react";
import { HelixCanvas } from "@/components/dna/helix-canvas";
import { apply, initialJob, progress, type FailureReason, type Job } from "@/features/analysis/job";
import { playPreview, type Scenario } from "@/features/analysis/preview";
import { sequenceFor } from "@/features/helix/helix";

interface AnalysisViewProps {
  username: string;
  scenario: Scenario;
  profileUrl?: string;
}

const FAILURES: Record<FailureReason, { title: (user: string) => string; body: string; retry: boolean }> = {
  "not-found": {
    title: (user) => `We couldn't find @${user}`,
    body: "Check the spelling, or paste the profile URL.",
    retry: false,
  },
  empty: {
    title: (user) => `@${user} has no public repositories yet`,
    body: "dna reads public code. Push something, or sign in later to include private repositories.",
    retry: false,
  },
  "rate-limited": {
    title: () => "GitHub needs a breather",
    body: "We hit GitHub's rate limit. Nothing is lost; try again in a few minutes.",
    retry: true,
  },
  "insufficient-evidence": {
    title: () => "Not enough to go on yet",
    body: "We found too little code you wrote to say anything true about how you work. We'd rather say nothing than guess.",
    retry: false,
  },
  network: {
    title: () => "Lost the connection",
    body: "Nothing is lost. Try again.",
    retry: true,
  },
};

export function AnalysisView({ username, scenario, profileUrl }: AnalysisViewProps) {
  const [attempt, setAttempt] = useState(0);
  return (
    <Attempt
      key={attempt}
      username={username}
      scenario={attempt === 0 ? scenario : "success"}
      profileUrl={profileUrl}
      onRetry={() => setAttempt((count) => count + 1)}
    />
  );
}

function Attempt({ username, scenario, profileUrl, onRetry }: AnalysisViewProps & { onRetry: () => void }) {
  const [job, dispatch] = useReducer(apply, username, initialJob);
  const bases = useMemo(() => sequenceFor(username), [username]);

  useEffect(() => playPreview(scenario, dispatch), [scenario]);

  return (
    <section className="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:px-10">
      <div>
        <p data-testid="preview-notice" className="font-mono text-xs text-muted">
          preview · simulated analysis, not your real data
        </p>
        <p className="mt-6 font-mono text-sm text-muted">$ dna --reveal {username}</p>
        <h1 className="mt-4 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
          <Title job={job} />
        </h1>
        <ol className="mt-10 space-y-3 text-[15px]">
          {job.stages.map((stage) => (
            <li key={stage.id} data-testid="stage" data-status={stage.status} className="flex items-center gap-3">
              <StageMark status={stage.status} />
              <span className={stage.status === "pending" ? "text-muted/60" : stage.status === "running" ? "text-text" : "text-muted"}>
                {stage.label}
              </span>
            </li>
          ))}
        </ol>
        <Outcome job={job} profileUrl={profileUrl} onRetry={onRetry} />
      </div>
      <HelixCanvas
        seed={`dna:${username}`}
        bases={bases}
        built={progress(job)}
        label={`DNA helix for @${username}, built as the analysis progresses`}
        className="order-first mx-auto aspect-[15/16] w-full max-w-[200px] lg:order-none lg:max-w-[380px]"
      />
    </section>
  );
}

function Title({ job }: { job: Job }) {
  if (job.status === "done") return <>@{job.username} is ready.</>;
  if (job.status === "failed" && job.failure) return <>{FAILURES[job.failure].title(job.username)}</>;
  return <>Reading @{job.username}</>;
}

function StageMark({ status }: { status: Job["stages"][number]["status"] }) {
  const marks = { done: "✓", running: "▍", failed: "×", pending: "·" };
  return (
    <span
      aria-hidden
      className={`w-3 text-center font-mono text-xs ${status === "running" ? "animate-pulse text-text" : status === "failed" ? "text-danger" : "text-muted"}`}
    >
      {marks[status]}
    </span>
  );
}

function Outcome({ job, profileUrl, onRetry }: { job: Job; profileUrl?: string; onRetry: () => void }) {
  if (job.status === "done" && profileUrl) {
    return (
      <div data-testid="analysis-done" className="mt-10 text-[15px] text-muted">
        <p>This was a preview of the flow, but @{job.username} already has a published DNA.</p>
        <Link
          href={profileUrl}
          data-testid="open-profile"
          className="mt-5 inline-flex h-11 items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-fg transition-[opacity,scale] duration-150 ease-(--ease-out) hover:opacity-90 active:scale-[0.97]"
        >
          See @{job.username}&apos;s DNA →
        </Link>
      </div>
    );
  }
  if (job.status === "done") {
    return (
      <div data-testid="analysis-done" className="mt-10 text-[15px] text-muted">
        <p>This was a preview of the flow. The real analysis of your repositories arrives with the engine.</p>
        <Link href="/" className="mt-4 inline-block text-text underline-offset-4 hover:underline">
          Back to start
        </Link>
      </div>
    );
  }
  if (job.status !== "failed" || !job.failure) return null;

  const failure = FAILURES[job.failure];
  return (
    <div data-testid="analysis-failure" className="mt-10 text-[15px]">
      <p className="max-w-[44ch] text-muted">{failure.body}</p>
      <div className="mt-5 flex items-center gap-5">
        {failure.retry && (
          <button
            type="button"
            data-testid="retry"
            onClick={onRetry}
            className="h-10 rounded-[4px] bg-accent px-4 text-sm font-medium text-accent-fg transition-[opacity,scale] duration-150 ease-(--ease-out) hover:opacity-90 active:scale-[0.97]"
          >
            Try again
          </button>
        )}
        <Link href="/" data-testid="try-another" className="text-sm text-text underline-offset-4 hover:underline">
          {job.failure === "not-found" || job.failure === "empty" ? "Try another username" : "Back to start"}
        </Link>
      </div>
    </div>
  );
}
