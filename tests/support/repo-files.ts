import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export function readRepoFiles(dir: string): Map<string, string> {
  const root = path.resolve(process.cwd(), dir);
  return new Map(
    readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const absolute = path.join(entry.parentPath, entry.name);
        return [path.relative(root, absolute).split(path.sep).join("/"), readFileSync(absolute, "utf8")] as const;
      }),
  );
}
