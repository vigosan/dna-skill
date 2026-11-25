import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { parseGithubUsername } from "@/features/github/username";

const PROFILES_ROOT = path.join(process.cwd(), "profiles");
const PACKAGE_DIR = "dna-skills";

const Confidence = z.enum(["low", "medium", "high"]);

export const PublishedDna = z.object({
  schemaVersion: z.string(),
  dnaVersion: z.string(),
  createdAt: z.string(),
  identity: z.object({ githubUsername: z.string(), displayName: z.string() }),
  archetype: z.object({
    primary: z.string(),
    secondary: z.string().optional(),
    reasons: z.array(z.object({ criterion: z.string(), evidence: z.array(z.string()) })).min(1),
    overriddenByUser: z.boolean(),
  }),
  technologies: z.array(
    z.object({
      id: z.string(),
      repoCount: z.number().int(),
      confidence: Confidence,
      provenance: z.enum(["observed", "inferred", "confirmed", "generic"]),
    }),
  ),
  confirmedPreferences: z.array(z.object({ statement: z.string(), source: z.string() })),
  uncertainties: z.array(z.object({ topic: z.string(), suggestedQuestion: z.string() })),
  scope: z.object({
    reposConsidered: z.number().int(),
    reposAnalysed: z.number().int(),
    includesPrivate: z.boolean(),
    limitations: z.array(z.string()),
  }),
});

export const Manifest = z.object({
  profile: z.string(),
  dnaVersion: z.string(),
  generatedAt: z.string(),
  skills: z.array(
    z.object({
      name: z.string(),
      confidence: Confidence,
      layer: z.string().optional(),
      scope: z.string().optional(),
      sources: z.array(z.string()),
    }),
  ),
});

export interface Skill {
  name: string;
  description: string;
  content: string;
}

export interface Profile {
  dna: z.infer<typeof PublishedDna>;
  manifest: z.infer<typeof Manifest>;
  skills: Skill[];
}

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
