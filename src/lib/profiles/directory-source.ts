import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseGithubUsername } from "@/features/github/username";
import type { ProfileSource } from "./source";

export function directorySource(dir: string): ProfileSource {
  const root = path.resolve(process.cwd(), dir);

  const list = async () =>
    (await readdir(root, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name.toLowerCase());

  return {
    list,
    async files(username) {
      const parsed = parseGithubUsername(username);
      if (!parsed.ok || parsed.username !== username) return "missing";
      const name = username.toLowerCase();
      if (!(await list()).includes(name)) return "missing";
      const base = path.join(root, name);
      const entries = await readdir(base, { recursive: true, withFileTypes: true });
      const files = await Promise.all(
        entries
          .filter((entry) => entry.isFile())
          .map(async (entry) => {
            const absolute = path.join(entry.parentPath, entry.name);
            return [path.relative(base, absolute).split(path.sep).join("/"), await readFile(absolute, "utf8")] as const;
          }),
      );
      return new Map(files);
    },
  };
}
