import { describe, expect, it } from "vitest";
import { isImperative, validateSkill } from "./validate";

const skill = (overrides: { name?: string; dir?: string; frontmatter?: string; body?: string } = {}) => {
  const name = overrides.name ?? "octocat-methodology";
  return {
    dir: overrides.dir ?? name,
    content: `---\nname: ${name}\ndescription: How @octocat works. Use when writing code in their projects.\n${overrides.frontmatter ?? ""}---\n\n${overrides.body ?? "# Working like @octocat\n"}`,
  };
};

describe("validateSkill", () => {
  it("accepts a skill that follows the Agent Skills spec", () => {
    expect(validateSkill(skill())).toEqual([]);
  });

  it("requires the name to match its directory, or agents won't load it", () => {
    expect(validateSkill(skill({ dir: "other" }))).toContain("name must equal the directory name");
  });

  it("rejects names the spec forbids", () => {
    expect(validateSkill(skill({ name: "Octo--Cat" }))).toContain("name must be 1-64 lowercase letters, digits and single hyphens");
  });

  it("refuses allowed-tools, because a generated skill must never pre-approve running tools", () => {
    expect(validateSkill(skill({ frontmatter: "allowed-tools: Bash\n" }))).toContain("allowed-tools is never emitted");
  });

  it("keeps the body under 500 lines, the spec's limit for what loads into context", () => {
    expect(validateSkill(skill({ body: "- Use it\n".repeat(500) }))).toContain("SKILL.md must be under 500 lines");
  });

  it("needs a description, since agents pick skills by it", () => {
    const content = "---\nname: octocat-methodology\n---\n\n# x\n";
    expect(validateSkill({ dir: "octocat-methodology", content })).toContain("description must be 1-1024 characters");
  });
});

describe("isImperative", () => {
  it("accepts instructions an agent can follow", () => {
    expect(isImperative("Write the failing test first.")).toBe(true);
    expect(isImperative("When a request is ambiguous, ask before coding.")).toBe(true);
  });

  it("rejects lines that describe the person instead of telling the agent what to do", () => {
    expect(isImperative("This developer writes tests first.")).toBe(false);
    expect(isImperative("The user likes small commits.")).toBe(false);
    expect(isImperative("Writes the failing test first.")).toBe(false);
    expect(isImperative("He prefers Vitest.")).toBe(false);
  });
});
