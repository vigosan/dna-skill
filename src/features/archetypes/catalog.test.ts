import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { parseProfileRepo } from "@/features/profiles/repo";
import { readRepoFiles } from "../../../tests/support/repo-files";
import { ARCHETYPES, archetypeName } from "./catalog";

describe("archetype catalog", () => {
  it("names every archetype a published profile uses, so no page shows a raw id", async () => {
    for (const username of readdirSync("tests/fixtures/profiles")) {
      const parsed = parseProfileRepo(username, readRepoFiles(`tests/fixtures/profiles/${username}`));
      if (!parsed.ok) continue;
      const { primary, secondary } = parsed.profile.dna.archetype;
      expect(ARCHETYPES[primary]).toBeDefined();
      if (secondary) expect(ARCHETYPES[secondary]).toBeDefined();
    }
  });

  it("falls back to the explorer archetype for unknown ids", () => {
    expect(archetypeName("made-up")).toBe("The Full Stack Explorer");
  });
});
