"use client";

import { useState } from "react";

interface SkillRowProps {
  username: string;
  name: string;
  description: string;
  tag: string;
  content: string;
}

export function SkillRow({ username, name, description, tag, content }: SkillRowProps) {
  const [open, setOpen] = useState(false);

  return (
    <li data-testid={`skill-${name}`} className="py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="font-mono text-sm text-text">{name}</p>
        <div className="flex items-center gap-5 text-sm">
          <button
            type="button"
            data-testid="toggle-preview"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="text-muted transition-colors hover:text-text"
          >
            {open ? "Hide" : "Preview"}
          </button>
          <a
            data-testid="download-skill"
            href={`/api/skills/${username}?skill=${name}`}
            className="text-text underline-offset-4 hover:underline"
          >
            Download
          </a>
        </div>
      </div>
      <p className="mt-2 max-w-[70ch] text-[15px] text-muted">{description}</p>
      <p className="mt-2 font-mono text-xs text-muted">{tag}</p>
      {open && (
        <pre
          data-testid="skill-preview"
          className="mt-4 max-h-[420px] overflow-auto rounded-card border border-border bg-surface p-5 font-mono text-[12.5px] leading-relaxed text-text/85"
        >
          {content}
        </pre>
      )}
    </li>
  );
}
