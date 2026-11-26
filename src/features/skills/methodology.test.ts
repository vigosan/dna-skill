import { describe, expect, it } from "vitest";
import { methodologySkill } from "./methodology";
import { validateSkill } from "./validate";

const input = {
  username: "octocat",
  dnaVersion: "0.1",
  instructions: [
    { text: "Write commit titles without prefixes.", group: "interview" },
    { text: "Write the failing test first.", group: "testing" },
    { text: "Keep domain logic free of framework imports.", group: "architecture" },
    { text: "Run the full suite before committing.", group: "testing" },
  ],
  uncertainties: [{ topic: "Memoization", suggestedQuestion: "Keep useMemo or trust the React Compiler?" }],
};

describe("methodologySkill", () => {
  const skill = methodologySkill(input);

  it("produces a valid Agent Skill named after the person", () => {
    expect(skill.dir).toBe("octocat-methodology");
    expect(validateSkill(skill)).toEqual([]);
  });

  it("always starts with precedence, so the project in front of the agent wins over personal habits", () => {
    expect(skill.content.indexOf("## Precedence")).toBeLessThan(skill.content.indexOf("## Confirmed in the interview"));
    expect(skill.content).toContain("The current repository's own rules");
  });

  it("puts interview answers first, then the written rules grouped by topic", () => {
    const order = ["## Confirmed in the interview", "- Write commit titles without prefixes.", "## Architecture", "## Testing"].map((text) =>
      skill.content.indexOf(text),
    );
    expect(order.every((position) => position > 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(skill.content).toContain("## Testing\n\n- Write the failing test first.\n- Run the full suite before committing.\n");
  });

  it("tells the agent to ask about what the person hasn't confirmed, instead of guessing", () => {
    expect(skill.content).toContain("## Not confirmed yet\n\n- Ask before assuming: Keep useMemo or trust the React Compiler?\n");
  });

  it("records where it came from in metadata, never allowed-tools", () => {
    expect(skill.content).toContain('dna-version: "0.1"');
    expect(skill.content).toContain("dna-profile: https://dna.vicent.io/@octocat");
    expect(skill.content).not.toContain("allowed-tools");
  });

  it("writes acronyms in topic headings the way people write them", () => {
    const api = methodologySkill({ ...input, instructions: [{ text: "Return JSON:API documents.", group: "api-design" }], uncertainties: [] });
    expect(api.content).toContain("## API design");
  });

  it("leaves out empty sections", () => {
    const bare = methodologySkill({ ...input, instructions: [{ text: "Write the failing test first.", group: "testing" }], uncertainties: [] });
    expect(bare.content).not.toContain("## Confirmed in the interview");
    expect(bare.content).not.toContain("## Not confirmed yet");
  });

  it("refuses to build a skill with nothing to instruct, rather than shipping only boilerplate", () => {
    expect(() => methodologySkill({ ...input, instructions: [], uncertainties: [] })).toThrow("no instructions");
  });
});
