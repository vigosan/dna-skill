import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it, vi } from "vitest";
import { readProfile } from "@/lib/profiles/load";
import { GET } from "./route";

vi.mock("@/lib/profiles/cached", () => ({ getProfile: (username: string) => readProfile(username) }));

const call = (username: string, query = "") =>
  GET(new Request(`http://localhost/api/skills/${username}${query}`), { params: Promise.resolve({ username }) });

describe("GET /api/skills/[username]", () => {
  it("downloads the whole skill package as a zip that unpacks into dna-skills/", async () => {
    const response = await call("vigosan");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/zip");
    expect(response.headers.get("content-disposition")).toContain("dna-vigosan-skills.zip");
    const files = unzipSync(new Uint8Array(await response.arrayBuffer()));
    expect(Object.keys(files)).toContain("dna-skills/manifest.json");
    expect(strFromU8(files["dna-skills/vigosan-methodology/SKILL.md"])).toMatch(/^---\nname: vigosan-methodology/);
  });

  it("downloads a single SKILL.md when one skill is asked for", async () => {
    const response = await call("vigosan", "?skill=vigosan-frontend");
    expect(response.headers.get("content-type")).toContain("text/markdown");
    expect(await response.text()).toMatch(/^---\nname: vigosan-frontend/);
  });

  it("404s for skills the profile doesn't have, instead of reading arbitrary paths", async () => {
    expect((await call("vigosan", "?skill=../developer-dna.json")).status).toBe(404);
  });

  it("404s for accounts without a published profile", async () => {
    expect((await call("octocat")).status).toBe(404);
  });
});
