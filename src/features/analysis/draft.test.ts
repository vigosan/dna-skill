import { describe, expect, it } from "vitest";
import { compareTechnologies, draftDna } from "./draft";
import type { AccountSnapshot, RepositorySnapshot } from "./snapshot";

const snapshot = (name: string, overrides: Partial<RepositorySnapshot> = {}): RepositorySnapshot => ({
  name,
  fork: false,
  archived: false,
  pushedAt: "2026-10-01T00:00:00Z",
  size: 100,
  paths: [],
  packages: [],
  ...overrides,
});

const account: AccountSnapshot = {
  username: "octocat",
  collectedAt: "2026-11-25T00:00:00Z",
  repositories: [snapshot("app"), snapshot("huge"), snapshot("upstream", { fork: true })],
  excluded: [{ repo: "upstream", reason: "fork" }],
  snapshots: [
    snapshot("app", { paths: ["CLAUDE.md"], packages: [{ path: "package.json", dependencies: ["react"] }] }),
    snapshot("huge", { truncated: true, packages: [{ path: "package.json", dependencies: ["react"] }] }),
  ],
  instructions: [],
};

describe("draftDna", () => {
  const draft = draftDna(account);

  it("brings together technologies and the developer's own agent instructions", () => {
    expect(draft.technologies.map(({ id, repoCount }) => [id, repoCount])).toEqual([["react", 2]]);
    expect(draft.agentInstructions).toEqual([{ repo: "app", path: "CLAUDE.md", kind: "claude", scope: "project" }]);
  });

  it("states its scope with real counts and the reasons repositories were left out", () => {
    expect(draft.scope).toMatchObject({ reposConsidered: 3, reposAnalysed: 2, includesPrivate: false, reposExcluded: [{ repo: "upstream", reason: "fork" }] });
  });

  it("lists its limitations, including repositories too large to read completely", () => {
    expect(draft.scope.limitations).toEqual(["Only public repositories", "File list incomplete for huge (too large to list in one request)"]);
  });
});

describe("compareTechnologies", () => {
  it("splits technologies into found, missed and extra so a draft can be judged against a reviewed DNA", () => {
    const result = compareTechnologies(
      [
        { id: "react", repoCount: 9 },
        { id: "vite", repoCount: 3 },
      ],
      [
        { id: "react", repoCount: 8 },
        { id: "swift", repoCount: 2 },
      ],
    );
    expect(result).toEqual({
      found: [{ id: "react", draft: 9, reference: 8 }],
      missed: [{ id: "swift", reference: 2 }],
      extra: [{ id: "vite", draft: 3 }],
    });
  });
});
