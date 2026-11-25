import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { compareTechnologies, draftDna } from "@/features/analysis/draft";
import type { AccountSnapshot } from "@/features/analysis/snapshot";
import { parseGithubUsername } from "@/features/github/username";
import { loadProfile } from "@/features/profiles/load";
import { collectAccount } from "@/lib/github/collect";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    max: { type: "string", default: "12" },
    record: { type: "string" },
    from: { type: "string" },
  },
});

const parsed = parseGithubUsername(positionals[0] ?? "");
if (!parsed.ok) {
  console.error("Usage: pnpm dna:read <github-username> [--max 12] [--record file.json] [--from file.json]");
  process.exit(1);
}
const username = parsed.username;

const account: AccountSnapshot = values.from
  ? JSON.parse(await readFile(values.from, "utf8"))
  : await collectAccount(username, { now: new Date(), max: Number(values.max) });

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
draft.agentInstructions.forEach(({ repo, path: file }) => console.log(`  ${repo}/${file}`));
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
