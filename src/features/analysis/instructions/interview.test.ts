import { describe, expect, it } from "vitest";
import type { InterviewQuestion } from "./conflicts";
import { parseAnswer, resolveInterview } from "./interview";

const rule = (statement: string) => ({
  statement,
  category: "workflow" as const,
  provenance: "confirmed" as const,
  scope: "global" as const,
  sources: [{ repo: "dotfiles", path: "dot_claude/CLAUDE.md.tmpl" }],
});

const commits: InterviewQuestion = {
  topic: "Commit title prefixes",
  question: "Should commit titles use feat:/fix: prefixes?",
  options: ["Use type(scope) prefixes", "No prefixes, plain descriptive titles"],
  rules: [rule("No prefixes"), rule("Conventional Commits")],
};

const memo: InterviewQuestion = {
  topic: "Manual memoization",
  question: "Remove useMemo in favour of the React Compiler?",
  options: ["Trust the compiler", "Keep useMemo"],
  rules: [rule("Relies on the compiler"), rule("Uses useMemo")],
};

describe("resolveInterview", () => {
  it("turns each answer into a confirmed preference, because what the person says outranks what we inferred", () => {
    const { confirmedPreferences } = resolveInterview([commits], [1]);
    expect(confirmedPreferences).toEqual([{ statement: "Commit title prefixes: No prefixes, plain descriptive titles", source: "interview" }]);
  });

  it("keeps a skipped question as an open uncertainty, so the skill says that rule is unconfirmed", () => {
    const { confirmedPreferences, uncertainties } = resolveInterview([commits, memo], [0, null]);
    expect(confirmedPreferences.map((p) => p.statement)).toEqual(["Commit title prefixes: Use type(scope) prefixes"]);
    expect(uncertainties).toEqual([{ topic: "Manual memoization", suggestedQuestion: "Remove useMemo in favour of the React Compiler?" }]);
  });

  it("lists the rules each answer settles, so they can be left out of the skills instead of contradicting the answer", () => {
    const { settledRules } = resolveInterview([commits], [1]);
    expect(settledRules).toEqual(commits.rules);
  });

  it("also sets aside the rules of a skipped question, so an agent never gets both sides of a contradiction", () => {
    const { settledRules } = resolveInterview([commits, memo], [1, null]);
    expect(settledRules).toEqual([...commits.rules, ...memo.rules]);
  });
});

describe("parseAnswer", () => {
  it("reads the option number the person typed", () => {
    expect(parseAnswer("2", commits)).toBe(1);
  });

  it("treats an empty answer as a skip, since the interview is optional", () => {
    expect(parseAnswer("  ", commits)).toBeNull();
  });

  it("rejects a number that isn't one of the options, so a typo isn't stored as a preference", () => {
    expect(parseAnswer("3", commits)).toBeUndefined();
    expect(parseAnswer("yes", commits)).toBeUndefined();
  });
});
