import { describe, expect, it } from "vitest";
import { readRepoFiles } from "../../../tests/support/repo-files";
import { parseProfileRepo, skillPackage } from "./repo";

const vigosan = () => readRepoFiles("tests/fixtures/profiles/vigosan");

const withFile = (path: string, content: string) => new Map(vigosan()).set(path, content);

const withManifestSkill = (name: string) => {
  const files = vigosan();
  const manifest = JSON.parse(files.get("dna-skills/manifest.json")!);
  manifest.skills.push({ name, confidence: "low", sources: [] });
  return new Map(files).set("dna-skills/manifest.json", JSON.stringify(manifest));
};

describe("parseProfileRepo", () => {
  it("accepts @vigosan's published repo with every manifest skill", () => {
    const result = parseProfileRepo("vigosan", vigosan());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.profile.skills.map((skill) => skill.name)).toEqual(result.profile.manifest.skills.map((skill) => skill.name));
  });

  it("rejects a repo whose DNA names someone else, so nobody can publish a profile for another account", () => {
    expect(parseProfileRepo("alice", vigosan())).toEqual({ ok: false, reason: "identity mismatch" });
  });

  it("matches the owner case-insensitively, like GitHub usernames", () => {
    expect(parseProfileRepo("VigoSan", vigosan()).ok).toBe(true);
  });

  it.each(["../../etc", "Foo Bar", ""])("rejects manifest skill name %j instead of reading outside dna-skills", (name) => {
    const result = parseProfileRepo("vigosan", withManifestSkill(name));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toContain("skill name");
  });

  it("rejects a manifest skill whose SKILL.md is missing", () => {
    const result = parseProfileRepo("vigosan", withManifestSkill("vigosan-ghost"));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toContain("missing");
  });

  it("rejects invalid DNA JSON with a short reason instead of throwing", () => {
    const result = parseProfileRepo("vigosan", withFile("developer-dna.json", "{"));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason.startsWith("developer-dna.json")).toBe(true);
  });
});

describe("skillPackage", () => {
  it("packages only dna-skills files, sorted, so a download never includes anything else from the repo", () => {
    const paths = skillPackage(withFile("src/evil.sh", "rm -rf /")).map((file) => file.path);
    expect(paths.every((path) => path.startsWith("dna-skills/"))).toBe(true);
    expect(paths).toContain("dna-skills/vigosan-methodology/references/evidence.md");
    expect(paths).toEqual(paths.toSorted());
  });
});
