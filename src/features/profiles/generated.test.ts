import { describe, expect, it } from "vitest";
import { readRepoFiles } from "../../../tests/support/repo-files";
import { GENERATED_PATH, generatedRecord, isEdited } from "./generated";
import { isProfilePath } from "./repo";

const sealed = () => {
  const files = readRepoFiles("tests/fixtures/profiles/vigosan");
  return new Map(files).set(GENERATED_PATH, JSON.stringify(generatedRecord(files)));
};

describe("isEdited", () => {
  it("a freshly sealed repo is not edited", () => {
    expect(isEdited(sealed())).toBe(false);
  });

  it("changing any skill file marks it edited, so the profile can say so", () => {
    const files = sealed().set("dna-skills/vigosan-methodology/SKILL.md", "---\nname: vigosan-methodology\n---\nchanged");
    expect(isEdited(files)).toBe(true);
  });

  it("editing README.md does not mark it edited, because the README is for people", () => {
    expect(isEdited(sealed().set("README.md", "# hello"))).toBe(false);
  });

  it("a repo without a record counts as edited", () => {
    const files = readRepoFiles("tests/fixtures/profiles/vigosan");
    files.delete(GENERATED_PATH);
    expect(isEdited(files)).toBe(true);
  });

  it("ignores files outside the profile layout, so sealing a cloned repo (.git, LICENSE) still reads as not edited on the web", () => {
    const clone = sealed().set(".git/HEAD", "ref: refs/heads/main").set("LICENSE", "MIT");
    const sealedClone = new Map(clone).set(GENERATED_PATH, JSON.stringify(generatedRecord(clone)));
    const asTheWebSeesIt = new Map([...sealedClone].filter(([path]) => isProfilePath(path)));
    expect(isEdited(asTheWebSeesIt)).toBe(false);
  });
});
