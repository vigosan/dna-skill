import { describe, expect, it } from "vitest";
import { listProfiles, loadProfile } from "@/features/profiles/load";
import { ARCHETYPES, archetypeName } from "./catalog";

describe("archetype catalog", () => {
  it("names every archetype a published profile uses, so no page shows a raw id", async () => {
    for (const username of await listProfiles()) {
      const { primary, secondary } = (await loadProfile(username))!.dna.archetype;
      expect(ARCHETYPES[primary]).toBeDefined();
      if (secondary) expect(ARCHETYPES[secondary]).toBeDefined();
    }
  });

  it("falls back to the explorer archetype for unknown ids", () => {
    expect(archetypeName("made-up")).toBe("The Full Stack Explorer");
  });
});
