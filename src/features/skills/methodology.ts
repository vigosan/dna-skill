import { PATTERN_CATEGORIES } from "../analysis/instructions/extract";
import { validateSkill } from "./validate";

const PROFILE_URL = "https://dna.vicent.io/@";
const INTERVIEW = "interview";

interface MethodologyInput {
  username: string;
  dnaVersion: string;
  instructions: { text: string; group: string }[];
  uncertainties: { topic: string; suggestedQuestion: string }[];
}

export function methodologySkill({ username, dnaVersion, instructions, uncertainties }: MethodologyInput) {
  if (instructions.length === 0) throw new Error(`no instructions to build a skill for @${username}`);

  const dir = `${username.toLowerCase()}-methodology`;
  const groups = Map.groupBy(instructions, ({ group }) => group);
  const topics = [...groups.keys()]
    .filter((group) => group !== INTERVIEW)
    .toSorted((a, b) => rank(a) - rank(b));

  const sections = [
    section("Precedence", [
      "1. The current repository's own rules (its CLAUDE.md, AGENTS.md, lint config, existing code) win over this skill.",
      "2. What was confirmed in the interview wins over the other rules below.",
      "3. When the repository clearly does something else, follow it and say so.",
    ]),
    groups.has(INTERVIEW) && section("Confirmed in the interview", bullets(groups.get(INTERVIEW)!)),
    ...topics.map((topic) => section(title(topic), bullets(groups.get(topic)!))),
    uncertainties.length > 0 && section("Not confirmed yet", uncertainties.map(({ suggestedQuestion }) => `- Ask before assuming: ${suggestedQuestion}`)),
  ].filter(Boolean);

  const content = `---
name: ${dir}
description: How @${username} works, from the rules they wrote for coding agents and their interview answers. Use when writing, changing, testing or committing code in @${username}'s projects.
license: MIT
metadata:
  generator: dna
  dna-version: "${dnaVersion}"
  dna-profile: ${PROFILE_URL}${username}
---

# Working like @${username}

${sections.join("\n")}`;

  const skill = { dir, content };
  const problems = validateSkill(skill);
  if (problems.length) throw new Error(`invalid skill ${dir}: ${problems.join("; ")}`);
  return skill;
}

function section(heading: string, lines: string[]) {
  return `## ${heading}\n\n${lines.join("\n")}\n`;
}

function bullets(items: { text: string }[]) {
  return items.map(({ text }) => `- ${text}`);
}

function rank(group: string) {
  const index = PATTERN_CATEGORIES.indexOf(group as (typeof PATTERN_CATEGORIES)[number]);
  return index === -1 ? PATTERN_CATEGORIES.length : index;
}

function title(group: string) {
  const words = group.replaceAll("-", " ").replace(/^api\b/, "API");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
