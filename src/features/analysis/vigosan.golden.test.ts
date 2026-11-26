import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PublishedDna } from "@/features/profiles/schema";
import { assembleDna } from "./assemble";
import { compareTechnologies, draftDna } from "./draft";
import type { AccountSnapshot } from "./snapshot";

const read = (file: string) => JSON.parse(readFileSync(path.join(process.cwd(), file), "utf8"));
const account: AccountSnapshot = read("tests/fixtures/github/vigosan.json");
const reviewed = PublishedDna.parse(read("tests/fixtures/profiles/vigosan/developer-dna.json"));

describe("draft DNA for @vigosan, from his recorded public GitHub", () => {
  const draft = draftDna(account);
  const { found, missed } = compareTechnologies(draft.technologies, reviewed.technologies);

  it("recovers every technology of the hand-reviewed DNA, so the engine can replace the manual reading", () => {
    expect(missed).toEqual([]);
  });

  it("counts the same repositories as the review, except GitHub Actions in vinyl-finder, which falls outside the 24-month window", () => {
    const differences = found.filter(({ draft: d, reference }) => d !== reference);
    expect(differences).toEqual([{ id: "github-actions", draft: 4, reference: 5 }]);
  });

  it("finds his own agent instructions, the source the review learnt the most from", () => {
    const files = draft.agentInstructions.map(({ repo, path: file }) => `${repo}/${file}`);
    expect(files).toEqual(expect.arrayContaining(["dotfiles/dot_claude/CLAUDE.md.tmpl", "welist-io/CLAUDE.md", "miguelsoro-com/CLAUDE.md"]));
  });

  it("keeps the text of his global rules and drops files that only held framework boilerplate", () => {
    const files = account.instructions.map(({ repo, path: file, scope }) => `${scope} ${repo}/${file}`);
    expect(files).toContain("global dotfiles/dot_claude/CLAUDE.md.tmpl");
    expect(files.filter((file) => file.includes("roios/"))).toEqual([]);
  });

  it("names the Polyglot archetype, the secondary one in the reviewed DNA, from technologies alone", () => {
    const dna = assembleDna({ username: "vigosan", draft, now: new Date("2026-11-27T00:00:00Z") });
    expect(dna.archetype.primary).toBe(reviewed.archetype.secondary);
  });
});
