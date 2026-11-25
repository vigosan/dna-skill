import type { RepositorySummary } from "./snapshot";

export type ExclusionReason = "fork" | "archived" | "empty" | "stale" | "over-limit";

const WINDOW_MONTHS = 24;

export function selectRepositories<T extends RepositorySummary>(repositories: T[], { now, max }: { now: Date; max: number }) {
  const windowStart = new Date(now);
  windowStart.setUTCMonth(windowStart.getUTCMonth() - WINDOW_MONTHS);

  const excluded: { repo: string; reason: ExclusionReason }[] = [];
  const eligible = repositories.filter((repository) => {
    const reason = exclusionReason(repository, windowStart);
    if (reason) excluded.push({ repo: repository.name, reason });
    return !reason;
  });

  const ranked = eligible.toSorted((a, b) => b.pushedAt.localeCompare(a.pushedAt));
  ranked.slice(max).forEach((repository) => excluded.push({ repo: repository.name, reason: "over-limit" }));
  return { selected: ranked.slice(0, max), excluded };
}

function exclusionReason(repository: RepositorySummary, windowStart: Date): ExclusionReason | null {
  if (repository.fork) return "fork";
  if (repository.archived) return "archived";
  if (repository.size === 0) return "empty";
  if (new Date(repository.pushedAt) < windowStart) return "stale";
  return null;
}
