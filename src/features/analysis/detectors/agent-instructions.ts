import type { RepositorySnapshot } from "../snapshot";

export type AgentInstructionKind = "claude" | "agents" | "skill" | "cursor";

const KINDS: [AgentInstructionKind, RegExp][] = [
  ["claude", /(^|\/)CLAUDE\.md$/],
  ["agents", /(^|\/)AGENTS\.md$/],
  ["skill", /(^|\/)SKILL\.md$/],
  ["cursor", /(^|\/)\.cursor\/rules\/[^/]+$/],
];

export function findAgentInstructions(repositories: RepositorySnapshot[]) {
  return repositories.flatMap((repository) =>
    repository.paths.flatMap((path) => {
      const kind = KINDS.find(([, pattern]) => pattern.test(path))?.[0];
      return kind ? [{ repo: repository.name, path, kind }] : [];
    }),
  );
}
