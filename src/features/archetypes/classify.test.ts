import { describe, expect, it } from "vitest";
import { classifyArchetype } from "./classify";

const tech = (id: string, repos: string[]) => ({ id, repos });

describe("classifyArchetype", () => {
  it("calls someone a Quality Guardian when most of their repos run tests and several have end-to-end tests, and says why", () => {
    const result = classifyArchetype({
      reposAnalysed: 4,
      technologies: [tech("vitest", ["a", "b", "c"]), tech("playwright", ["a", "b"])],
    });
    expect(result.primary).toBe("quality-guardian");
    expect(result.reasons).toEqual([
      { criterion: "Tests in most repositories", evidence: ["a", "b", "c"] },
      { criterion: "End-to-end tests in 2 or more repositories", evidence: ["a", "b"] },
    ]);
  });

  it("calls someone a Polyglot when they ship in three or more language ecosystems", () => {
    const result = classifyArchetype({
      reposAnalysed: 6,
      technologies: [tech("typescript", ["web"]), tech("swift", ["mac"]), tech("cpp", ["dj"])],
    });
    expect(result.primary).toBe("polyglot");
    expect(result.reasons).toEqual([{ criterion: "Works in 3 or more language ecosystems", evidence: ["typescript", "swift", "cpp"] }]);
  });

  it("keeps the runner-up as a secondary archetype, since most people are more than one thing", () => {
    const result = classifyArchetype({
      reposAnalysed: 4,
      technologies: [tech("vitest", ["a", "b", "c"]), tech("playwright", ["a", "b"]), tech("typescript", ["a"]), tech("swift", ["m"]), tech("python", ["p"])],
    });
    expect(result.primary).toBe("quality-guardian");
    expect(result.secondary).toBe("polyglot");
  });

  it("falls back to the Full Stack Explorer and says so, instead of inventing a sharper label", () => {
    const result = classifyArchetype({ reposAnalysed: 5, technologies: [tech("react", ["a"])] });
    expect(result.primary).toBe("full-stack-explorer");
    expect(result.secondary).toBeUndefined();
    expect(result.reasons).toEqual([{ criterion: "Not enough evidence for a more specific archetype", evidence: [] }]);
  });

  it("calls someone an Automation Wizard when CI runs in most repos and they containerise", () => {
    const result = classifyArchetype({
      reposAnalysed: 5,
      technologies: [tech("github-actions", ["a", "b", "c"]), tech("docker", ["a", "d"])],
    });
    expect(result.primary).toBe("automation-wizard");
  });
});
