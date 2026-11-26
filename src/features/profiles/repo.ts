import type { z } from "zod";
import { isEdited } from "./generated";

export { isProfilePath } from "./layout";
import { Manifest, PublishedDna, type Profile } from "./schema";

export type RepoFiles = Map<string, string>;

export const PROFILE_REPO = "dna";
export const PROFILE_TOPIC = "dna-profile";

const SKILLS_DIR = "dna-skills";
const SKILL_NAME = /^[a-z0-9-]{1,64}$/;

type Parsed = { ok: true; profile: Profile; edited: boolean } | { ok: false; reason: string };

export function parseProfileRepo(owner: string, files: RepoFiles): Parsed {
  const dna = parseJson("developer-dna.json", files, PublishedDna);
  if (!dna.ok) return dna;
  if (dna.value.identity.githubUsername.toLowerCase() !== owner.toLowerCase()) return { ok: false, reason: "identity mismatch" };

  const manifest = parseJson(`${SKILLS_DIR}/manifest.json`, files, Manifest);
  if (!manifest.ok) return manifest;

  const skills = [];
  for (const { name } of manifest.value.skills) {
    if (!SKILL_NAME.test(name)) return { ok: false, reason: `invalid skill name ${JSON.stringify(name)}` };
    const content = files.get(`${SKILLS_DIR}/${name}/SKILL.md`);
    if (content === undefined) return { ok: false, reason: `${name}/SKILL.md is missing` };
    skills.push({ name, description: frontmatter(content, "description"), content });
  }

  return { ok: true, profile: { dna: dna.value, manifest: manifest.value, skills }, edited: isEdited(files) };
}

export function skillPackage(files: RepoFiles) {
  return [...files]
    .filter(([path]) => path.startsWith(`${SKILLS_DIR}/`))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([path, content]) => ({ path, content }));
}

function parseJson<T extends z.ZodType>(path: string, files: RepoFiles, schema: T): { ok: true; value: z.infer<T> } | { ok: false; reason: string } {
  const text = files.get(path);
  if (text === undefined) return { ok: false, reason: `${path} is missing` };
  try {
    const result = schema.safeParse(JSON.parse(text));
    return result.success ? { ok: true, value: result.data } : { ok: false, reason: `${path} does not match the schema` };
  } catch {
    return { ok: false, reason: `${path} is not valid JSON` };
  }
}

function frontmatter(content: string, key: string) {
  const header = content.split("---")[1] ?? "";
  return header.match(new RegExp(`^${key}: (.+)$`, "m"))?.[1].trim() ?? "";
}
