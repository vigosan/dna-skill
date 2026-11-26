import { describe, expect, it } from "vitest";
import { PublishedDna } from "../profiles/schema";
import { assembleDna } from "./assemble";
import { draftDna } from "./draft";
import type { Rule } from "./instructions/extract";
import type { AccountSnapshot, RepositorySnapshot } from "./snapshot";

const snapshot = (name: string, dependencies: string[]): RepositorySnapshot => ({
  name,
  fork: false,
  archived: false,
  pushedAt: "2026-10-01T00:00:00Z",
  size: 100,
  paths: [],
  packages: [{ path: "package.json", dependencies }],
});

const account: AccountSnapshot = {
  username: "octocat",
  collectedAt: "2026-11-25T00:00:00Z",
  repositories: [snapshot("app", []), snapshot("site", [])],
  excluded: [],
  snapshots: [snapshot("app", ["react", "vitest", "@playwright/test"]), snapshot("site", ["react", "vitest", "@playwright/test"])],
  instructions: [],
};

const rule = (statement: string, path = "CLAUDE.md"): Rule => ({
  statement,
  category: "workflow",
  provenance: "confirmed",
  scope: "global",
  sources: [{ repo: "dotfiles", path }],
});

const noPrefix = rule("Writes commit titles without prefixes");
const conventional = rule("Uses Conventional Commits", "git-commits.md");
const tdd = rule("Writes the failing test first");

const now = new Date("2026-11-27T10:00:00Z");

function assemble(overrides: Partial<Parameters<typeof assembleDna>[0]> = {}) {
  return assembleDna({
    username: "octocat",
    draft: draftDna(account),
    rules: [noPrefix, conventional, tdd],
    interview: {
      confirmedPreferences: [{ statement: "Commit title prefixes: No prefixes", source: "interview" }],
      uncertainties: [{ topic: "Memoization", suggestedQuestion: "Keep useMemo?" }],
      settledRules: [noPrefix, conventional],
    },
    now,
    ...overrides,
  });
}

describe("assembleDna", () => {
  it("produces a DNA the profile pages accept, so what dna writes can be published as is", () => {
    expect(PublishedDna.safeParse(assemble()).success).toBe(true);
  });

  it("puts the person's interview answers first, then the rules they wrote, each pointing back to its file", () => {
    expect(assemble().confirmedPreferences).toEqual([
      { statement: "Commit title prefixes: No prefixes", source: "interview" },
      { statement: "Writes the failing test first", source: "dotfiles/CLAUDE.md" },
    ]);
  });

  it("leaves out the rules an answer settled, so the DNA never says both sides of a contradiction", () => {
    const statements = assemble().confirmedPreferences.map((p) => p.statement);
    expect(statements).not.toContain(noPrefix.statement);
    expect(statements).not.toContain(conventional.statement);
  });

  it("keeps skipped questions as uncertainties", () => {
    expect(assemble().uncertainties).toEqual([{ topic: "Memoization", suggestedQuestion: "Keep useMemo?" }]);
  });

  it("takes the archetype and its reasons from the detected technologies", () => {
    expect(assemble().archetype).toMatchObject({ primary: "quality-guardian", overriddenByUser: false });
  });

  it("carries the observed technologies and the real scope", () => {
    const dna = assemble();
    expect(dna.technologies).toContainEqual({ id: "vitest", repoCount: 2, confidence: "medium", provenance: "observed" });
    expect(dna.scope).toEqual({ reposConsidered: 2, reposAnalysed: 2, includesPrivate: false, limitations: ["Only public repositories"] });
  });

  it("uses the username as the display name, since we never read a real name", () => {
    expect(assemble().identity).toEqual({ githubUsername: "octocat", displayName: "octocat" });
  });

  it("says rules weren't read when no AI call was made, instead of looking like a person with no rules", () => {
    const dna = assemble({ rules: undefined, interview: undefined });
    expect(dna.confirmedPreferences).toEqual([]);
    expect(dna.scope.limitations).toContain("Agent instructions not read: rules and interview need an AI key");
  });

  it("stamps when it was made", () => {
    expect(assemble().createdAt).toBe("2026-11-27T10:00:00.000Z");
  });
});
