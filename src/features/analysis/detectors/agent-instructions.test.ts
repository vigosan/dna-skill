import { describe, expect, it } from "vitest";
import type { RepositorySnapshot } from "../snapshot";
import { findAgentInstructions } from "./agent-instructions";

const snapshot = (name: string, paths: string[]): RepositorySnapshot => ({
  name,
  fork: false,
  archived: false,
  pushedAt: "2026-10-01T00:00:00Z",
  size: 100,
  paths,
  packages: [],
});

describe("findAgentInstructions", () => {
  it("finds the rules a developer already wrote for agents, the highest-signal source we have", () => {
    const found = findAgentInstructions([
      snapshot("app", ["CLAUDE.md", "apps/web/AGENTS.md", "src/index.ts"]),
      snapshot("dotfiles", ["dot_claude/CLAUDE.md", "dot_claude/skills/review/SKILL.md", ".cursor/rules/style.mdc"]),
    ]);
    expect(found).toEqual([
      { repo: "app", path: "CLAUDE.md", kind: "claude" },
      { repo: "app", path: "apps/web/AGENTS.md", kind: "agents" },
      { repo: "dotfiles", path: "dot_claude/CLAUDE.md", kind: "claude" },
      { repo: "dotfiles", path: "dot_claude/skills/review/SKILL.md", kind: "skill" },
      { repo: "dotfiles", path: ".cursor/rules/style.mdc", kind: "cursor" },
    ]);
  });

  it("ignores files that only mention the names", () => {
    expect(findAgentInstructions([snapshot("docs", ["docs/about-CLAUDE.md.txt", "notes/agents.md"])])).toEqual([]);
  });
});
