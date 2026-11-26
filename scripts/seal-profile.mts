import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { GENERATED_PATH, generatedRecord } from "@/features/profiles/generated";
import { readRepoFiles } from "../tests/support/repo-files";

const dir = process.argv[2];
if (!dir) {
  console.error("Usage: pnpm dna:seal <profile-dir>");
  process.exit(1);
}

const target = path.join(dir, GENERATED_PATH);
await mkdir(path.dirname(target), { recursive: true });
await writeFile(target, `${JSON.stringify(generatedRecord(readRepoFiles(dir)), null, 2)}\n`);
console.log(`sealed ${target}`);
