import { describe, expect, it } from "vitest";
import { directorySource } from "./directory-source";

const source = directorySource("tests/fixtures/profiles");

describe("directorySource", () => {
  it("lists the profile directories, so tests and E2E can run without GitHub", async () => {
    expect(await source.list()).toContain("vigosan");
  });

  it("reads a profile's files with repo-relative paths", async () => {
    const files = await source.files("vigosan");
    if (typeof files === "string") throw new Error(files);
    expect(files.has("developer-dna.json")).toBe(true);
    expect(files.has("dna-skills/vigosan-methodology/SKILL.md")).toBe(true);
  });

  it("refuses usernames that would escape the directory", async () => {
    expect(await source.files("../etc")).toBe("missing");
  });

  it("returns null for a profile that doesn't exist", async () => {
    expect(await source.files("octocat")).toBe("missing");
  });
});
