import { parseGithubUsername } from "@/features/github/username";
import { PROFILE_REPO, PROFILE_TOPIC } from "@/features/profiles/repo";
import type { ProfileSource } from "./source";

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";
const MAX_FILES = 100;
const MAX_FILE_BYTES = 256 * 1024;
const ALLOWED = /^(developer-dna\.json|README\.md|\.dna\/generated\.json|dna-skills\/.+)$/;

interface Options {
  token?: string;
  fetch?: typeof fetch;
}

export function githubSource({ token, fetch: request = fetch }: Options = {}): ProfileSource {
  const headers = { Accept: "application/vnd.github+json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };

  const api = async <T>(path: string): Promise<T | null> => {
    const response = await request(`${API}${path}`, { headers });
    return response.ok ? response.json() : null;
  };

  return {
    async list() {
      const result = await api<{ items: { name: string; fork: boolean; owner: { login: string } }[] }>(
        `/search/repositories?q=topic:${PROFILE_TOPIC}+in:name+${PROFILE_REPO}&per_page=100`,
      );
      return (result?.items ?? [])
        .filter((repo) => repo.name === PROFILE_REPO && !repo.fork)
        .map((repo) => repo.owner.login.toLowerCase());
    },

    async files(username) {
      const parsed = parseGithubUsername(username);
      if (!parsed.ok || parsed.username !== username) return null;
      const tree = await api<{ tree: { path: string; type: string; size?: number }[] }>(
        `/repos/${username}/${PROFILE_REPO}/git/trees/HEAD?recursive=1`,
      );
      if (!tree) return null;
      const paths = tree.tree
        .filter((entry) => entry.type === "blob" && ALLOWED.test(entry.path) && (entry.size ?? 0) <= MAX_FILE_BYTES)
        .slice(0, MAX_FILES)
        .map((entry) => entry.path);
      const contents = await Promise.all(
        paths.map(async (path) => {
          const response = await request(`${RAW}/${username}/${PROFILE_REPO}/HEAD/${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
          return response.ok ? ([path, await response.text()] as const) : null;
        }),
      );
      if (contents.some((entry) => entry === null)) return null;
      return new Map(contents as (readonly [string, string])[]);
    },
  };
}
