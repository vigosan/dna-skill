import { describe, expect, it } from "vitest";
import { selectRepositories } from "./select";
import type { RepositorySummary } from "./snapshot";

const NOW = new Date("2026-11-25T00:00:00Z");

const repo = (name: string, overrides: Partial<RepositorySummary> = {}): RepositorySummary => ({
  name,
  fork: false,
  archived: false,
  pushedAt: "2026-10-01T00:00:00Z",
  size: 100,
  ...overrides,
});

describe("selectRepositories", () => {
  it("keeps the developer's own recent work", () => {
    const { selected } = selectRepositories([repo("app")], { now: NOW, max: 12 });
    expect(selected.map((r) => r.name)).toEqual(["app"]);
  });

  it.each([
    ["fork", repo("upstream", { fork: true })],
    ["archived", repo("old-idea", { archived: true })],
    ["empty", repo("placeholder", { size: 0 })],
    ["stale", repo("2019-thing", { pushedAt: "2024-11-24T00:00:00Z" })],
  ] as const)("excludes a %s repository and says why, so the profile can list what it did not read", (reason, candidate) => {
    const { selected, excluded } = selectRepositories([candidate], { now: NOW, max: 12 });
    expect(selected).toEqual([]);
    expect(excluded).toEqual([{ repo: candidate.name, reason }]);
  });

  it("keeps the most recently pushed repositories when there are more than the limit", () => {
    const repos = [
      repo("older", { pushedAt: "2026-01-01T00:00:00Z" }),
      repo("newest", { pushedAt: "2026-11-01T00:00:00Z" }),
      repo("middle", { pushedAt: "2026-06-01T00:00:00Z" }),
    ];
    const { selected, excluded } = selectRepositories(repos, { now: NOW, max: 2 });
    expect(selected.map((r) => r.name)).toEqual(["newest", "middle"]);
    expect(excluded).toEqual([{ repo: "older", reason: "over-limit" }]);
  });
});
