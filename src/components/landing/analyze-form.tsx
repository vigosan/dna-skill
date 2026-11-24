"use client";

import { ArrowRight } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { parseGithubUsername, type UsernameResult } from "@/features/github/username";

type Failure = Extract<UsernameResult, { ok: false }>["reason"];

const MESSAGES: Record<Failure, string> = {
  empty: "Enter a GitHub username or profile URL.",
  invalid: "That doesn't look like a valid GitHub username.",
  "not-github": "Only github.com profiles are supported.",
  repository: "That's a repository. Enter a profile URL or username instead.",
};

export function AnalyzeForm() {
  const [result, setResult] = useState<UsernameResult | null>(null);
  const messageId = useId();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("username");
    setResult(parseGithubUsername(typeof value === "string" ? value : ""));
  }

  const failed = result !== null && !result.ok;

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto flex w-full max-w-[620px] flex-col gap-3">
      <label htmlFor={`${messageId}-input`} className="sr-only">
        GitHub username or profile URL
      </label>
      <input
        id={`${messageId}-input`}
        name="username"
        data-testid="analyze-input"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="github.com/username"
        aria-invalid={failed}
        aria-describedby={result ? messageId : undefined}
        className="h-14 w-full rounded-card border border-border bg-surface px-5 font-mono text-[15px] text-text outline-none transition-colors placeholder:text-muted focus-visible:border-accent aria-invalid:border-danger"
      />
      <button
        type="submit"
        data-testid="analyze-submit"
        className="group inline-flex h-13 w-full items-center justify-center gap-2 rounded-card bg-accent text-[15px] font-semibold text-accent-fg transition-[opacity,scale] duration-150 ease-(--ease-out) hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Reveal my DNA
        <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
      </button>
      <div id={messageId} aria-live="polite" className="min-h-6 text-center text-sm">
        {result && !result.ok && (
          <p data-testid="analyze-error" className="text-danger">
            {MESSAGES[result.reason]}
          </p>
        )}
        {result?.ok && (
          <p data-testid="analyze-status" className="text-muted">
            <span className="font-mono text-text">@{result.username}</span> looks valid. Live analysis is not open
            yet: this is a prototype. <a href="#example" className="text-text underline decoration-muted/50 underline-offset-4 transition-[text-decoration-color] hover:decoration-text">See an example profile</a>.
          </p>
        )}
        {!result && <p className="text-muted">Free. No signup required.</p>}
      </div>
    </form>
  );
}
