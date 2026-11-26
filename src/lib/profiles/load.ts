import { parseProfileRepo, skillPackage } from "@/features/profiles/repo";
import type { Profile } from "@/features/profiles/schema";
import { profileSource } from "./source";

export type LoadedProfile = Profile & { edited: boolean };

export type ProfileRead =
  | { status: "ok"; profile: LoadedProfile; package: { path: string; content: string }[] }
  | { status: "missing" }
  | { status: "unavailable" }
  | { status: "invalid"; reason: string };

export async function readProfile(username: string): Promise<ProfileRead> {
  const owner = username.toLowerCase();
  const files = await profileSource().files(owner);
  if (files === "missing" || files === "unavailable") return { status: files };
  const parsed = parseProfileRepo(owner, files);
  if (!parsed.ok) return { status: "invalid", reason: parsed.reason };
  return { status: "ok", profile: { ...parsed.profile, edited: parsed.edited }, package: skillPackage(files) };
}

export function profileCacheLife(read: ProfileRead): "seconds" | "minutes" | "hours" {
  if (read.status === "unavailable") return "seconds";
  if (read.status === "missing") return "minutes";
  return "hours";
}

export async function loadProfile(username: string): Promise<LoadedProfile | null> {
  const result = await readProfile(username);
  return result.status === "ok" ? result.profile : null;
}

export async function listProfiles() {
  return profileSource().list();
}

const FALLBACK_PROFILE = "vigosan";

export async function profileStaticParams() {
  const usernames = await listProfiles().catch((): string[] => []);
  return (usernames.length ? usernames : [FALLBACK_PROFILE]).map((username) => ({ username }));
}
