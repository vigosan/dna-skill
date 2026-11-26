import { classifyArchetype } from "../archetypes/classify";
import { PublishedDna } from "../profiles/schema";
import type { draftDna } from "./draft";
import type { Rule } from "./instructions/extract";
import type { resolveInterview } from "./instructions/interview";

const SCHEMA_VERSION = "1.0";
const DNA_VERSION = "0.1";
const RULES_NOT_READ = "Agent instructions not read: rules and interview need an AI key";

interface Assembly {
  username: string;
  draft: ReturnType<typeof draftDna>;
  rules?: Rule[];
  interview?: ReturnType<typeof resolveInterview>;
  now: Date;
}

export function assembleDna({ username, draft, rules, interview, now }: Assembly) {
  const settled = new Set(interview?.settledRules ?? []);
  const written = (rules ?? [])
    .filter((rule) => !settled.has(rule))
    .map((rule) => ({ statement: rule.statement, source: rule.sources.map(({ repo, path }) => `${repo}/${path}`).join(", ") }));

  return PublishedDna.parse({
    schemaVersion: SCHEMA_VERSION,
    dnaVersion: DNA_VERSION,
    createdAt: now.toISOString(),
    identity: { githubUsername: username, displayName: username },
    archetype: { ...classifyArchetype({ reposAnalysed: draft.scope.reposAnalysed, technologies: draft.technologies }), overriddenByUser: false },
    technologies: draft.technologies.map(({ id, repoCount, confidence, provenance }) => ({ id, repoCount, confidence, provenance })),
    confirmedPreferences: [...(interview?.confirmedPreferences ?? []), ...written],
    uncertainties: interview?.uncertainties ?? [],
    scope: {
      reposConsidered: draft.scope.reposConsidered,
      reposAnalysed: draft.scope.reposAnalysed,
      includesPrivate: draft.scope.includesPrivate,
      limitations: [...draft.scope.limitations, ...(rules ? [] : [RULES_NOT_READ])],
    },
  });
}
