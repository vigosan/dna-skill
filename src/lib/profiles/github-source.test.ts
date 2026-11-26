import { describe, expect, it, vi } from "vitest";
import { githubSource } from "./github-source";

type Route = (url: string) => Response | undefined;

function fakeFetch(...routes: Route[]) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = String(input);
    for (const route of routes) {
      const response = route(url);
      if (response) return response;
    }
    return new Response("not found", { status: 404 });
  });
}

const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });

const search = (items: { owner: string; name: string; fork?: boolean }[]): Route => (url) =>
  url.startsWith("https://api.github.com/search/repositories")
    ? json({ items: items.map(({ owner, name, fork = false }) => ({ name, fork, owner: { login: owner } })) })
    : undefined;

const tree = (owner: string, paths: { path: string; size?: number }[]): Route => (url) =>
  url === `https://api.github.com/repos/${owner}/dna/git/trees/HEAD?recursive=1`
    ? json({ tree: paths.map(({ path, size = 10 }) => ({ path, type: "blob", size })), truncated: false })
    : undefined;

const raw = (owner: string): Route => (url) => {
  const prefix = `https://raw.githubusercontent.com/${owner}/dna/HEAD/`;
  return url.startsWith(prefix) ? new Response(`content of ${url.slice(prefix.length)}`) : undefined;
};

describe("githubSource.list", () => {
  it("lists owners of repos named dna with the dna-profile topic, lowercased, skipping forks and other repo names", async () => {
    const fetch = fakeFetch(search([{ owner: "VigoSan", name: "dna" }, { owner: "x", name: "dna-tools" }, { owner: "y", name: "dna", fork: true }]));
    expect(await githubSource({ fetch }).list()).toEqual(["vigosan"]);
  });
});

describe("githubSource.files", () => {
  it("fetches only the allowlisted files of a profile repo, never anything else in it", async () => {
    const fetch = fakeFetch(
      tree("vigosan", [{ path: "developer-dna.json" }, { path: "dna-skills/manifest.json" }, { path: "src/evil.sh" }, { path: ".dna/generated.json" }]),
      raw("vigosan"),
    );
    const files = await githubSource({ fetch }).files("vigosan");
    expect([...files!.keys()].sort()).toEqual([".dna/generated.json", "developer-dna.json", "dna-skills/manifest.json"]);
    expect(fetch.mock.calls.map(([url]) => String(url)).some((url) => url.includes("evil.sh"))).toBe(false);
  });

  it("caps a repo at 100 files and 256 KB per file, so a huge repo can't exhaust the server", async () => {
    const paths = Array.from({ length: 150 }, (_, i) => ({ path: `dna-skills/s${i}/SKILL.md` }));
    const fetch = fakeFetch(tree("big", [...paths, { path: "developer-dna.json", size: 300 * 1024 }]), raw("big"));
    const files = await githubSource({ fetch }).files("big");
    expect(files!.size).toBeLessThanOrEqual(100);
    expect(files!.has("developer-dna.json")).toBe(false);
  });

  it.each([403, 429, 500])("returns null when GitHub answers %i, so the page degrades instead of crashing", async (status) => {
    const fetch = fakeFetch(() => new Response("nope", { status }));
    expect(await githubSource({ fetch }).files("vigosan")).toBeNull();
  });

  it("rejects invalid usernames before any request", async () => {
    const fetch = fakeFetch();
    expect(await githubSource({ fetch }).files("../x")).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends the token when one is configured, for higher rate limits", async () => {
    const fetch = fakeFetch(tree("vigosan", []), raw("vigosan"));
    await githubSource({ token: "t", fetch }).files("vigosan");
    const [, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer t");
  });
});
