import { findAgentInstructions } from "./detectors/agent-instructions";
import { aggregateTechnologies } from "./detectors/technologies";
import type { AccountSnapshot } from "./snapshot";

interface Counted {
  id: string;
  repoCount: number;
}

export function draftDna(account: AccountSnapshot) {
  const truncated = account.snapshots.filter((snapshot) => snapshot.truncated).map((snapshot) => snapshot.name);

  return {
    technologies: aggregateTechnologies(account.snapshots),
    agentInstructions: findAgentInstructions(account.snapshots),
    scope: {
      reposConsidered: account.repositories.length,
      reposAnalysed: account.snapshots.length,
      reposExcluded: account.excluded,
      includesPrivate: false,
      limitations: [
        "Only public repositories",
        ...(truncated.length ? [`File list incomplete for ${truncated.join(", ")} (too large to list in one request)`] : []),
      ],
    },
  };
}

export function compareTechnologies(draft: Counted[], reference: Counted[]) {
  const inDraft = new Map(draft.map(({ id, repoCount }) => [id, repoCount]));
  const inReference = new Map(reference.map(({ id, repoCount }) => [id, repoCount]));

  return {
    found: reference.filter(({ id }) => inDraft.has(id)).map(({ id, repoCount }) => ({ id, draft: inDraft.get(id)!, reference: repoCount })),
    missed: reference.filter(({ id }) => !inDraft.has(id)).map(({ id, repoCount }) => ({ id, reference: repoCount })),
    extra: draft.filter(({ id }) => !inReference.has(id)).map(({ id, repoCount }) => ({ id, draft: repoCount })),
  };
}
