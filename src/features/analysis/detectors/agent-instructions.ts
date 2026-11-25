import type { RepositorySnapshot } from "../snapshot";

export type AgentInstructionKind = "claude" | "agents" | "skill" | "cursor";
export type AgentInstructionScope = "global" | "project";

const GLOBAL_DIR = /^dot_claude\//;

const KINDS: [AgentInstructionKind, RegExp][] = [
  ["claude", /(^|\/)CLAUDE\.md(\.tmpl)?$/],
  ["agents", /(^|\/)AGENTS\.md(\.tmpl)?$/],
  ["skill", /(^|\/)SKILL\.md$|^dot_claude\/skills\/.+\.md$/],
  ["cursor", /(^|\/)\.cursor\/rules\/[^/]+$/],
];

export interface AgentInstructionFile {
  repo: string;
  path: string;
  kind: AgentInstructionKind;
  scope: AgentInstructionScope;
}

export function findAgentInstructions(repositories: RepositorySnapshot[]): AgentInstructionFile[] {
  return repositories.flatMap((repository) =>
    repository.paths.flatMap((path) => {
      const kind = KINDS.find(([, pattern]) => pattern.test(path))?.[0];
      return kind ? [{ repo: repository.name, path, kind, scope: GLOBAL_DIR.test(path) ? "global" : "project" } as const] : [];
    }),
  );
}
