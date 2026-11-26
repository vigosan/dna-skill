import { createHash } from "node:crypto";
import { isProfilePath } from "./layout";

export const GENERATED_PATH = ".dna/generated.json";
const UNSEALED = new Set([GENERATED_PATH, "README.md"]);

export function generatedRecord(files: Map<string, string>) {
  const hashes = [...files]
    .filter(([path]) => isProfilePath(path) && !UNSEALED.has(path))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([path, content]) => [path, createHash("sha256").update(content).digest("hex")] as const);
  return { version: 1 as const, files: Object.fromEntries(hashes) };
}

export function isEdited(files: Map<string, string>) {
  const recorded = files.get(GENERATED_PATH);
  if (!recorded) return true;
  try {
    return JSON.stringify(JSON.parse(recorded)) !== JSON.stringify(generatedRecord(files));
  } catch {
    return true;
  }
}
