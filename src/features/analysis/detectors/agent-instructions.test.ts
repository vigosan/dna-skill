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
      snapshot("app", ["CLAUDE.md", "apps/web/AGENTS.md", ".claude/skills/release/SKILL.md", "src/index.ts"]),
      snapshot("tools", [".cursor/rules/style.mdc"]),
    ]);
    expect(found).toEqual([
      { repo: "app", path: "CLAUDE.md", kind: "claude", scope: "project" },
      { repo: "app", path: "apps/web/AGENTS.md", kind: "agents", scope: "project" },
      { repo: "app", path: ".claude/skills/release/SKILL.md", kind: "skill", scope: "project" },
      { repo: "tools", path: ".cursor/rules/style.mdc", kind: "cursor", scope: "project" },
    ]);
  });

  it("recognises global rules kept in dotfiles, including chezmoi templates, because they apply to every project", () => {
    const found = findAgentInstructions([
      snapshot("dotfiles", ["CLAUDE.md", "dot_claude/CLAUDE.md.tmpl", "dot_claude/skills/testing-patterns.md", "dot_claude/settings.json.tmpl"]),
    ]);
    expect(found).toEqual([
      { repo: "dotfiles", path: "CLAUDE.md", kind: "claude", scope: "project" },
      { repo: "dotfiles", path: "dot_claude/CLAUDE.md.tmpl", kind: "claude", scope: "global" },
      { repo: "dotfiles", path: "dot_claude/skills/testing-patterns.md", kind: "skill", scope: "global" },
    ]);
  });

  it("ignores files that only mention the names", () => {
    expect(findAgentInstructions([snapshot("docs", ["docs/about-CLAUDE.md.txt", "notes/agents.md"])])).toEqual([]);
  });
});
