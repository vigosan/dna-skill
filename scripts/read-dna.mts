import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { parseArgs } from "node:util";
import { assembleDna } from "@/features/analysis/assemble";
import { compareTechnologies, draftDna } from "@/features/analysis/draft";
import { archetypeName } from "@/features/archetypes/catalog";
import { Manifest } from "@/features/profiles/schema";
import { writeInstructions } from "@/features/skills/instructions";
import { methodologySkill } from "@/features/skills/methodology";
import { findConflicts } from "@/features/analysis/instructions/conflicts";
import { extractRules, promptFor, type Rule } from "@/features/analysis/instructions/extract";
import { parseAnswer, resolveInterview, type Answer } from "@/features/analysis/instructions/interview";
import type { AccountSnapshot } from "@/features/analysis/snapshot";
import { parseGithubUsername } from "@/features/github/username";
import { loadProfile } from "@/lib/profiles/load";
import { estimateCostUsd, modelFor } from "@/lib/ai/models";
import { collectAccount } from "@/lib/github/collect";
import { fileAudit } from "@/lib/net/audit-log";
import { guardedFetch } from "@/lib/net/guarded-fetch";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    max: { type: "string", default: "12" },
    record: { type: "string" },
    from: { type: "string" },
    rules: { type: "boolean", default: false },
    local: { type: "boolean", default: false },
    "dry-run": { type: "boolean", default: false },
    yes: { type: "boolean", default: false },
  },
});

const AUDIT_LOG = path.join(homedir(), ".dna", "audit.log");
const network = guardedFetch({ audit: fileAudit(AUDIT_LOG) });

const parsed = parseGithubUsername(positionals[0] ?? "");
if (!parsed.ok) {
  console.error("Usage: pnpm dna:read <github-username> [--max 12] [--record file.json] [--from file.json] [--rules [--local] [--dry-run] [--yes]]");
  process.exit(1);
}
const username = parsed.username;

const account: AccountSnapshot = values.from
  ? JSON.parse(await readFile(values.from, "utf8"))
  : await collectAccount(username, { now: new Date(), max: Number(values.max), fetch: network });

if (values.record) {
  await mkdir(path.dirname(values.record), { recursive: true });
  await writeFile(values.record, `${JSON.stringify(account, null, 1)}\n`);
  console.log(`recorded ${values.record}`);
}

const draft = draftDna(account);

console.log(`\n@${username} · ${draft.scope.reposAnalysed} of ${draft.scope.reposConsidered} public repositories read\n`);
console.log("technologies (observed)");
draft.technologies.forEach(({ id, repoCount, confidence }) => console.log(`  ${id.padEnd(18)} ${String(repoCount).padStart(2)} repos  ${confidence}`));
console.log("\nagent instructions written by the developer");
account.instructions.forEach(({ repo, path: file, scope, text, redactions }) =>
  console.log(`  ${scope.padEnd(7)} ${repo}/${file}  ${text.length} chars${redactions ? `, ${redactions} secrets redacted` : ""}`),
);
console.log("\nexcluded");
const reasons = Map.groupBy(draft.scope.reposExcluded, ({ reason }) => reason);
reasons.forEach((repos, reason) => console.log(`  ${reason.padEnd(11)} ${repos.length}`));
console.log("\nlimitations");
draft.scope.limitations.forEach((limitation) => console.log(`  ${limitation}`));

const reference = await loadProfile(username);
if (reference) {
  const { found, missed, extra } = compareTechnologies(draft.technologies, reference.dna.technologies);
  console.log(`\ncompared with the reviewed DNA in profiles/${username}`);
  console.log(`  found   ${found.length}/${reference.dna.technologies.length}`);
  found.forEach(({ id, draft: d, reference: r }) => console.log(`    ${id.padEnd(18)} draft ${d}  reviewed ${r}`));
  console.log(`  missed  ${missed.map(({ id }) => id).join(", ") || "none"}`);
  console.log(`  extra   ${extra.map(({ id, draft: d }) => `${id} (${d})`).join(", ") || "none"}`);
}

let rules: Rule[] | undefined;
let interview: ReturnType<typeof resolveInterview> | undefined;
let instructions: { text: string; group: string }[] | undefined;

if (values.rules) {
  const sources = account.instructions.map((file, i) => ({ id: `s${i + 1}`, ...file }));
  const local = values.local || process.env.DNA_AI === "local";
  const prompt = promptFor(sources);
  const redactions = sources.reduce((sum, source) => sum + source.redactions, 0);
  console.log(`\nabout to send to ${local ? "Claude Code (your subscription)" : "the Claude API (your key)"}:`);
  sources.forEach((source) => console.log(`  ${source.repo}/${source.path}  ${source.text.length} chars`));
  console.log(`  ${prompt.length} chars in total, ${redactions} secrets redacted, nothing else from your repositories`);
  console.log("  then the rules it extracts, in a second call, to find the ones that contradict each other,");
  console.log("  and the rules plus your answers, in a third call, to write them as instructions for your skill");
  if (values["dry-run"]) {
    console.log(`\n${prompt}\n\ndry run: nothing was sent`);
    process.exit(0);
  }
  if (!values.yes) {
    const confirm = createInterface({ input: process.stdin, output: process.stdout });
    const answer = await confirm.question("send it? [y/N] ");
    confirm.close();
    if (answer.trim().toLowerCase() !== "y") {
      console.log("nothing was sent");
      process.exit(0);
    }
  }
  const extraction = await extractRules({ sources, model: await modelFor("synthesize", { local, fetch: network }) });
  rules = extraction.rules;
  const { dropped } = extraction;
  for (const scope of ["global", "project"] as const) {
    console.log(`\nconfirmed rules (${scope})`);
    rules
      .filter((rule) => rule.scope === scope)
      .forEach((rule) => console.log(`  [${rule.category}] ${rule.statement}  <- ${rule.sources.map((s) => `${s.repo}/${s.path}`).join(", ")}`));
  }
  console.log(`\ndropped: ${dropped.projectFacts} project facts, ${dropped.unsourced} unsourced`);
  const { questions, dropped: ungrounded, usage: comparison } = await findConflicts({ rules, model: await modelFor("synthesize", { local, fetch: network }) });
  console.log(`\ninterview: ${questions.length} questions from contradicting rules${ungrounded ? `, ${ungrounded} ungrounded dropped` : ""}`);
  const asking = process.stdin.isTTY ? createInterface({ input: process.stdin, output: process.stdout }) : null;
  if (asking && questions.length) console.log("  type an option number, or press enter to skip");
  const answers: Answer[] = [];
  for (const entry of questions) {
    console.log(`\n  ${entry.topic}: ${entry.question}`);
    entry.rules.forEach((rule) => console.log(`    - ${rule.statement}  <- ${rule.sources.map((s) => `${s.repo}/${s.path}`).join(", ")}`));
    entry.options.forEach((option, i) => console.log(`    ${i + 1}. ${option}`));
    let answer: Answer | undefined = asking ? undefined : null;
    while (answer === undefined) answer = parseAnswer(await asking!.question("  > ").catch(() => ""), entry);
    answers.push(answer);
  }
  asking?.close();
  interview = resolveInterview(questions, answers);
  console.log("\nconfirmed preferences (your answers)");
  interview.confirmedPreferences.forEach(({ statement }) => console.log(`  ${statement}`));
  console.log(`still open: ${interview.uncertainties.length}`);
  const settled = new Set(interview.settledRules);
  const guidance = [
    ...interview.confirmedPreferences.map(({ statement }) => ({ statement, group: "interview" })),
    ...rules.filter((rule) => !settled.has(rule)).map(({ statement, category }) => ({ statement, group: category })),
  ];
  const writing = await writeInstructions({ guidance, model: await modelFor("synthesize", { local, fetch: network }) });
  instructions = writing.instructions;
  console.log(`\nskill instructions: ${instructions.length} written${writing.dropped ? `, ${writing.dropped} dropped (not imperative or ungrounded)` : ""}`);
  const usage = {
    inputTokens: extraction.usage.inputTokens + comparison.inputTokens + writing.usage.inputTokens,
    outputTokens: extraction.usage.outputTokens + comparison.outputTokens + writing.usage.outputTokens,
  };
  console.log(`tokens: ${usage.inputTokens} in, ${usage.outputTokens} out${local ? " via Claude Code with your subscription; counts include Claude Code's own prompt" : ""}`);
  if (!local) console.log(`estimated cost: $${estimateCostUsd("synthesize", usage).toFixed(4)}`);
  if (reference) {
    console.log("\nconfirmed preferences in the reviewed DNA");
    reference.dna.confirmedPreferences.forEach(({ statement, source }) => console.log(`  ${statement}  (${source})`));
  }
}

const dna = assembleDna({ username, draft, rules, interview, now: new Date() });
console.log(`\narchetype: ${archetypeName(dna.archetype.primary)}${dna.archetype.secondary ? `, then ${archetypeName(dna.archetype.secondary)}` : ""}`);
dna.archetype.reasons.forEach(({ criterion, evidence }) => console.log(`  ${criterion}${evidence.length ? `: ${evidence.join(", ")}` : ""}`));
const dnaFile = path.join(homedir(), ".dna", username, "developer-dna.json");
await mkdir(path.dirname(dnaFile), { recursive: true });
await writeFile(dnaFile, `${JSON.stringify(dna, null, 2)}\n`);
console.log(`\nyour DNA, saved on this machine only: ${dnaFile}`);
if (instructions?.length) {
  const skill = methodologySkill({ username, dnaVersion: dna.dnaVersion, instructions, uncertainties: dna.uncertainties });
  const skillsDir = path.join(homedir(), ".dna", username, "dna-skills");
  await mkdir(path.join(skillsDir, skill.dir), { recursive: true });
  await writeFile(path.join(skillsDir, skill.dir, "SKILL.md"), skill.content);
  const manifest = Manifest.parse({
    profile: `https://dna.vicent.io/@${username}`,
    dnaVersion: dna.dnaVersion,
    generatedAt: dna.createdAt,
    skills: [{ name: skill.dir, confidence: "high", sources: ["agent instructions", ...(interview?.confirmedPreferences.length ? ["interview"] : [])] }],
  });
  await writeFile(path.join(skillsDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`your skill: ${path.join(skillsDir, skill.dir, "SKILL.md")}`);
}
console.log(`every request is logged in ${AUDIT_LOG}`);
