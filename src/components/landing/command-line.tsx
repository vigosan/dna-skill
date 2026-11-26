"use client";

import { useState } from "react";

const COPIED_MS = 1500;

export function CommandLine({ comment, command, soon = false }: { comment: string; command: string; soon?: boolean }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_MS);
  };

  if (soon) {
    return (
      <div data-testid="command-preview" className="flex flex-wrap items-baseline gap-x-6 gap-y-1 font-mono text-sm">
        <span className="w-[20ch] shrink-0 whitespace-nowrap">
          <span aria-hidden className="text-muted">
            ${" "}
          </span>
          <code data-testid="command" className="text-text">
            {command}
          </code>
        </span>
        <span className="text-muted"># {comment}</span>
      </div>
    );
  }

  return (
    <div className="font-mono text-sm">
      <p className="text-muted"># {comment}</p>
      <div className="mt-2 flex items-center gap-3 rounded-card border border-border bg-surface py-2 pr-2 pl-4">
        <span aria-hidden className="text-muted">
          $
        </span>
        <code data-testid="command" className="flex-1 truncate text-text">
          {command}
        </code>
        <button
          type="button"
          data-testid="copy-command"
          onClick={copy}
          aria-label={`Copy ${command}`}
          className="h-8 rounded-[4px] px-3 text-xs text-muted transition-[color,scale] duration-150 ease-(--ease-out) hover:text-text active:scale-[0.97]"
        >
          {copied ? "copied" : "copy"}
        </button>
      </div>
    </div>
  );
}
