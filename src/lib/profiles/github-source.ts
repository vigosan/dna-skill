import { parseGithubUsername } from "@/features/github/username";
import { isProfilePath, PROFILE_REPO, PROFILE_TOPIC } from "@/features/profiles/repo";
import { guardedFetch } from "@/lib/net/guarded-fetch";
import type { ProfileSource } from "./source";

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";
const MAX_FILES = 100;
const MAX_FILE_BYTES = 256 * 1024;
const TIMEOUT_MS = 10_000;

interface Options {
  token?: string;
  fetch?: typeof fetch;
}

export function githubSource({ token, fetch: request = guardedFetch() }: Options = {}): ProfileSource {
  const auth: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  const get = async (url: string, headers: Record<string, string> = {}) => {
    try {
      return await request(url, { headers: { ...headers, ...auth }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch {
      return null;
    }
  };

  return {
    async list() {
      const response = await get(`${API}/search/repositories?q=topic:${PROFILE_TOPIC}+in:name+${PROFILE_REPO}&per_page=100`, {
        Accept: "application/vnd.github+json",
      });
      if (!response?.ok) return [];
      const result: { items: { name: string; fork: boolean; owner: { login: string } }[] } = await response.json().catch(() => ({ items: [] }));
      return result.items.filter((repo) => repo.name === PROFILE_REPO && !repo.fork).map((repo) => repo.owner.login.toLowerCase());
    },

    async files(username) {
      const parsed = parseGithubUsername(username);
      if (!parsed.ok || parsed.username !== username) return "missing";
      const response = await get(`${API}/repos/${username}/${PROFILE_REPO}/git/trees/HEAD?recursive=1`, { Accept: "application/vnd.github+json" });
      if (response?.status === 404) return "missing";
      if (!response?.ok) return "unavailable";
      const tree: { tree: { path: string; type: string; size?: number }[] } | null = await response.json().catch(() => null);
      if (!tree) return "unavailable";

      const paths = tree.tree
        .filter((entry) => entry.type === "blob" && isProfilePath(entry.path) && (entry.size ?? 0) <= MAX_FILE_BYTES)
        .slice(0, MAX_FILES)
        .map((entry) => entry.path);
      const contents = await Promise.all(
        paths.map(async (path) => {
          const file = await get(`${RAW}/${username}/${PROFILE_REPO}/HEAD/${path.split("/").map(encodeURIComponent).join("/")}`);
          return file?.ok ? ([path, await file.text()] as const) : null;
        }),
      );
      if (contents.some((entry) => entry === null)) return "unavailable";
      return new Map(contents as (readonly [string, string])[]);
    },
  };
}
