import type { RepoFiles } from "@/features/profiles/repo";
import { directorySource } from "./directory-source";
import { githubSource } from "./github-source";

export interface ProfileSource {
  list(): Promise<string[]>;
  files(username: string): Promise<RepoFiles | "missing" | "unavailable">;
}

export function profileSource(): ProfileSource {
  const dir = process.env.DNA_PROFILES_DIR;
  return dir ? directorySource(dir) : githubSource({ token: process.env.GITHUB_TOKEN });
}
