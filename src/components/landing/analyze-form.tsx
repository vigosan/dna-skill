"use client";

import { CornerDownLeft } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { parseGithubUsername, type UsernameResult } from "@/features/github/username";

type Failure = Extract<UsernameResult, { ok: false }>["reason"];

const MESSAGES: Record<Failure, string> = {
  empty: "Enter a GitHub username or profile URL.",
  invalid: "That doesn't look like a valid GitHub username.",
  "not-github": "Only github.com profiles are supported.",
  repository: "That's a repository. Enter a profile URL or username instead.",
};

interface AnalyzeFormProps {
  onValueChange?: (value: string) => void;
  onReveal?: (username: string) => void;
}

export function AnalyzeForm({ onValueChange, onReveal }: AnalyzeFormProps) {
  const [result, setResult] = useState<UsernameResult | null>(null);
  const messageId = useId();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("username");
    const parsed = parseGithubUsername(typeof value === "string" ? value : "");
    setResult(parsed);
    if (parsed.ok) onReveal?.(parsed.username);
  }

  const failed = result !== null && !result.ok;

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-[480px]">
      <label htmlFor={`${messageId}-input`} className="sr-only">
        GitHub username or profile URL
      </label>
      <div className="flex h-12 items-center rounded-card border border-border bg-surface pl-4 transition-colors focus-within:border-text has-aria-invalid:border-danger">
        <span aria-hidden className="hidden font-mono text-sm text-muted sm:inline">
          github.com/
        </span>
        <input
          id={`${messageId}-input`}
          name="username"
          data-testid="analyze-input"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="username"
          onChange={(event) => onValueChange?.(event.target.value)}
          aria-invalid={failed}
          aria-describedby={result ? messageId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent font-mono text-sm text-text outline-none placeholder:text-muted/60"
        />
        <button
          type="submit"
          data-testid="analyze-submit"
          className="m-1 inline-flex h-10 shrink-0 items-center gap-2 rounded-[4px] bg-accent px-4 text-sm font-medium text-accent-fg transition-[opacity,scale] duration-150 ease-(--ease-out) hover:opacity-90 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Reveal
          <CornerDownLeft aria-hidden className="size-3.5" />
        </button>
      </div>
      <div id={messageId} aria-live="polite" className="mt-3 min-h-5 text-[13px]">
        {result && !result.ok && (
          <p data-testid="analyze-error" className="text-danger">
            {MESSAGES[result.reason]}
          </p>
        )}
        {result?.ok && (
          <p data-testid="analyze-status" className="text-muted">
            <span className="font-mono text-text">@{result.username}</span> · live analysis is not open yet.
          </p>
        )}
        {!result && <p className="text-muted">Free. No signup required.</p>}
      </div>
    </form>
  );
}
