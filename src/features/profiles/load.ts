import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseGithubUsername } from "@/features/github/username";
import { Manifest, PublishedDna, type Profile } from "./schema";

export { Manifest, PublishedDna, type Profile, type Skill } from "./schema";

const PROFILES_ROOT = path.join(process.cwd(), "tests/fixtures/profiles");
const PACKAGE_DIR = "dna-skills";

export async function loadProfile(username: string): Promise<Profile | null> {
  const dir = await profileDir(username);
  if (!dir) return null;

  const dna = PublishedDna.parse(JSON.parse(await readFile(path.join(dir, "developer-dna.json"), "utf8")));
  const manifest = Manifest.parse(JSON.parse(await readFile(path.join(dir, PACKAGE_DIR, "manifest.json"), "utf8")));
  const skills = await Promise.all(
    manifest.skills.map(async ({ name }) => {
      const content = await readFile(path.join(dir, PACKAGE_DIR, name, "SKILL.md"), "utf8");
      return { name, description: frontmatter(content, "description"), content };
    }),
  );
  return { dna, manifest, skills };
}

export async function listProfiles() {
  const entries = await readdir(PROFILES_ROOT, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
}

export async function packageFiles(username: string) {
  const dir = await profileDir(username);
  if (!dir) return null;
  const root = path.join(dir, PACKAGE_DIR);
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  return Promise.all(
    entries
      .filter((entry) => entry.isFile())
      .map(async (entry) => {
        const absolute = path.join(entry.parentPath, entry.name);
        return { path: path.posix.join(PACKAGE_DIR, path.relative(root, absolute).split(path.sep).join("/")), content: await readFile(absolute) };
      }),
  );
}

async function profileDir(username: string) {
  const parsed = parseGithubUsername(username);
  if (!parsed.ok || parsed.username !== username) return null;
  return (await listProfiles()).includes(username) ? path.join(PROFILES_ROOT, username) : null;
}

function frontmatter(content: string, key: string) {
  const header = content.split("---")[1] ?? "";
  return header.match(new RegExp(`^${key}: (.+)$`, "m"))?.[1].trim() ?? "";
}
