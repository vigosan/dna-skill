import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PublishedDna } from "@/features/profiles/schema";
import { helixFromDna } from "./from-dna";
import { createParticles } from "./helix";

const vigosan = PublishedDna.parse(
  JSON.parse(readFileSync(path.join(process.cwd(), "tests/fixtures/profiles/vigosan/developer-dna.json"), "utf8")),
);
const RUNGS = createParticles("x").filter((p) => p.kind === "base").length / 2;

const withChanges = (changes: Partial<typeof vigosan>) => ({ ...vigosan, ...changes });

describe("helixFromDna", () => {
  it("draws the same helix for the same DNA, so a person is always recognisable", () => {
    expect(helixFromDna(vigosan)).toEqual(helixFromDna(structuredClone(vigosan)));
  });

  it("ignores when the DNA was published, so re-publishing the same content keeps the same helix", () => {
    expect(helixFromDna(withChanges({ createdAt: "2030-01-01T00:00:00Z" }))).toEqual(helixFromDna(vigosan));
  });

  it("changes the helix when the DNA's content changes, because the figure is the DNA and not the username", () => {
    const changed = withChanges({
      confirmedPreferences: [...vigosan.confirmedPreferences, { statement: "Prefers small pull requests", source: "interview" }],
    });
    expect(helixFromDna(changed).bases).not.toEqual(helixFromDna(vigosan).bases);
    expect(helixFromDna(changed).seed).not.toBe(helixFromDna(vigosan).seed);
  });

  it("spells one valid base per rung of the drawn helix", () => {
    const { bases } = helixFromDna(vigosan);
    expect(bases).toHaveLength(RUNGS);
    bases.forEach((base) => expect(["A", "C", "G", "T"]).toContain(base));
  });

  it("gives people with the same archetypes the same opening genes, so similar people look related", () => {
    const other = withChanges({
      identity: { githubUsername: "someone", displayName: "Someone Else" },
      technologies: [{ id: "go", repoCount: 4, confidence: "high", provenance: "observed" }],
    });
    expect(helixFromDna(other).bases.slice(0, 4)).toEqual(helixFromDna(vigosan).bases.slice(0, 4));
  });

  it("starts differently when the primary archetype differs", () => {
    const other = withChanges({ archetype: { ...vigosan.archetype, primary: "architect" } });
    expect(helixFromDna(other).bases.slice(0, 2)).not.toEqual(helixFromDna(vigosan).bases.slice(0, 2));
  });

  it("gives people who build with the same top technologies the same technology genes", () => {
    const other = withChanges({
      identity: { githubUsername: "someone", displayName: "Someone Else" },
      archetype: { ...vigosan.archetype, primary: "architect", secondary: undefined },
    });
    expect(helixFromDna(other).bases.slice(4, 12)).toEqual(helixFromDna(vigosan).bases.slice(4, 12));
  });

  it("leaves the human strand pending until there is a human DNA to draw", () => {
    expect(helixFromDna(vigosan).human).toBe("pending");
  });
});
