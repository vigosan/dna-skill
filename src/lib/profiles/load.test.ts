import { describe, expect, it } from "vitest";
import { listProfiles, loadProfile, profileCacheLife, readProfile } from "./load";

describe("loadProfile", () => {
  it("loads a published profile with its validated DNA and every skill in the manifest", async () => {
    const profile = await loadProfile("vigosan");
    expect(profile?.dna.identity.githubUsername).toBe("vigosan");
    expect(profile?.skills.map((skill) => skill.name).sort()).toEqual(
      profile?.manifest.skills.map((skill) => skill.name).sort(),
    );
  });

  it("reads each skill's frontmatter so the page can describe it without guessing", async () => {
    const methodology = (await loadProfile("vigosan"))?.skills.find((skill) => skill.name === "vigosan-methodology");
    expect(methodology?.description).toMatch(/TDD/);
    expect(methodology?.content.startsWith("---\nname: vigosan-methodology")).toBe(true);
  });

  it("returns nothing for accounts that haven't published a profile", async () => {
    expect(await loadProfile("octocat")).toBeNull();
  });

  it("finds a profile whatever the username's casing, like GitHub", async () => {
    expect((await loadProfile("VigoSan"))?.dna.identity.githubUsername).toBe("vigosan");
  });

  it("knows whether the profile was edited since dna generated it", async () => {
    expect((await loadProfile("vigosan"))?.edited).toBe(false);
    expect((await loadProfile("edited-demo"))?.edited).toBe(true);
  });

  it("keeps the reason an invalid profile repo is not shown", async () => {
    expect(await readProfile("broken-demo")).toEqual({ status: "invalid", reason: "identity mismatch" });
    expect(await readProfile("octocat")).toEqual({ status: "missing" });
  });

  it.each(["../../etc", "vigosan/../../etc", "..", "", "github.com/vigosan"])(
    "rejects %j before reading anything, so a crafted username can't read other files",
    async (username) => {
      expect(await loadProfile(username)).toBeNull();
    },
  );
});

describe("listProfiles", () => {
  it("lists published usernames so their pages can be prerendered", async () => {
    expect(await listProfiles()).toContain("vigosan");
  });
});

describe("readProfile package", () => {
  it("packages the manifest and every skill file under dna-skills/, and nothing else", async () => {
    const result = await readProfile("vigosan");
    if (result.status !== "ok") throw new Error(result.status);
    const paths = result.package.map((file) => file.path);
    expect(paths).toContain("dna-skills/manifest.json");
    expect(paths).toContain("dna-skills/vigosan-methodology/SKILL.md");
    expect(paths).toContain("dna-skills/vigosan-methodology/references/evidence.md");
    expect(paths.every((path) => path.startsWith("dna-skills/") && !path.includes(".."))).toBe(true);
  });
});

describe("profileCacheLife", () => {
  it("caches what GitHub really said for hours, a missing repo for minutes, and an outage for seconds", () => {
    expect(profileCacheLife({ status: "invalid", reason: "x" })).toBe("hours");
    expect(profileCacheLife({ status: "missing" })).toBe("minutes");
    expect(profileCacheLife({ status: "unavailable" })).toBe("seconds");
  });
});
