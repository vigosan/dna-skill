import { describe, expect, it } from "vitest";
import { listProfiles, loadProfile, packageFiles } from "./load";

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

  it.each(["../../etc", "vigosan/../../etc", "..", "", "github.com/vigosan"])(
    "rejects %j before touching the disk, so a crafted username can't read other files",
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

describe("packageFiles", () => {
  it("packages the manifest and every skill file under dna-skills/, and nothing else", async () => {
    const files = await packageFiles("vigosan");
    const paths = files?.map((file) => file.path) ?? [];
    expect(paths).toContain("dna-skills/manifest.json");
    expect(paths).toContain("dna-skills/vigosan-methodology/SKILL.md");
    expect(paths).toContain("dna-skills/vigosan-methodology/references/evidence.md");
    expect(paths.every((path) => path.startsWith("dna-skills/") && !path.includes(".."))).toBe(true);
  });
});
