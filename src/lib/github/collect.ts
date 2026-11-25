import { findAgentInstructions } from "@/features/analysis/detectors/agent-instructions";
import { cleanInstructions } from "@/features/analysis/instructions/clean";
import { dependencyNames, isReadablePath } from "@/features/analysis/manifest";
import { selectRepositories } from "@/features/analysis/select";
import type { AccountSnapshot, RepositorySnapshot, RepositorySummary } from "@/features/analysis/snapshot";

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";
const MAX_MANIFESTS = 10;
const MAX_INSTRUCTION_FILES = 24;

interface ApiRepository {
  name: string;
  fork: boolean;
  archived: boolean;
  pushed_at: string;
  size: number;
  private: boolean;
  default_branch: string;
}

type Listed = RepositorySummary & { branch: string };

export async function collectAccount(username: string, { now, max }: { now: Date; max: number }): Promise<AccountSnapshot> {
  const repositories = await listOwnedRepositories(username);
  const { selected, excluded } = selectRepositories(repositories, { now, max });
  const snapshots = await Promise.all(selected.map((repository) => snapshotRepository(username, repository)));
  const branches = new Map(selected.map((repository) => [repository.name, repository.branch]));
  const instructionFiles = findAgentInstructions(snapshots)
    .toSorted((a, b) => (a.scope === b.scope ? 0 : a.scope === "global" ? -1 : 1))
    .slice(0, MAX_INSTRUCTION_FILES);
  const instructions = await Promise.all(
    instructionFiles.map(async ({ repo, path, scope }) => ({
      repo,
      path,
      scope,
      ...cleanInstructions(await raw(username, repo, branches.get(repo)!, path)),
    })),
  );

  return {
    username,
    collectedAt: now.toISOString(),
    repositories: repositories.map(({ name, fork, archived, pushedAt, size }) => ({ name, fork, archived, pushedAt, size })),
    excluded,
    snapshots,
    instructions: instructions.filter(({ text }) => text.length > 0),
  };
}

async function listOwnedRepositories(username: string): Promise<Listed[]> {
  const repositories: Listed[] = [];
  for (let page = 1; ; page++) {
    const batch = await api<ApiRepository[]>(`/users/${username}/repos?type=owner&per_page=100&page=${page}`);
    batch
      .filter((repository) => !repository.private)
      .forEach((repository) =>
        repositories.push({
          name: repository.name,
          fork: repository.fork,
          archived: repository.archived,
          pushedAt: repository.pushed_at,
          size: repository.size,
          branch: repository.default_branch,
        }),
      );
    if (batch.length < 100) return repositories;
  }
}

async function snapshotRepository(username: string, { branch, ...summary }: Listed): Promise<RepositorySnapshot> {
  const tree = await api<{ tree: { path: string; type: string }[]; truncated: boolean }>(
    `/repos/${username}/${summary.name}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
  );
  const paths = tree.tree.filter((entry) => entry.type === "blob" && isReadablePath(entry.path)).map((entry) => entry.path);
  const manifestPaths = paths.filter((path) => /(^|\/)package\.json$/.test(path)).slice(0, MAX_MANIFESTS);
  const packages = await Promise.all(
    manifestPaths.map(async (path) => ({ path, dependencies: dependencyNames(await raw(username, summary.name, branch, path)) })),
  );

  return {
    ...summary,
    paths,
    truncated: tree.truncated,
    packages: packages.flatMap(({ path, dependencies }) => (dependencies ? [{ path, dependencies }] : [])),
  };
}

async function api<T>(path: string): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(`${API}${path}`, {
    headers: { Accept: "application/vnd.github+json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!response.ok) throw new Error(`GitHub ${response.status} for ${path}`);
  return response.json();
}

async function raw(owner: string, repo: string, branch: string, path: string) {
  const response = await fetch(`${RAW}/${owner}/${repo}/${encodeURIComponent(branch)}/${path}`);
  if (!response.ok) throw new Error(`GitHub raw ${response.status} for ${owner}/${repo}/${path}`);
  return response.text();
}
