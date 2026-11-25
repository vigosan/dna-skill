import type { RepositorySnapshot } from "../snapshot";

interface TechnologyRule {
  id: string;
  dependencies?: RegExp;
  paths?: RegExp;
}

export const TECHNOLOGY_RULES: TechnologyRule[] = [
  { id: "typescript", dependencies: /^typescript$/, paths: /(^|\/)tsconfig(\.[\w-]+)?\.json$/ },
  { id: "react", dependencies: /^react$/ },
  { id: "nextjs", dependencies: /^next$/ },
  { id: "tailwindcss", dependencies: /^(tailwindcss|@tailwindcss\/.+)$/ },
  { id: "vitest", dependencies: /^vitest$/ },
  { id: "jest", dependencies: /^jest$/ },
  { id: "playwright", dependencies: /^@playwright\/test$/ },
  { id: "tanstack-query", dependencies: /^@tanstack\/react-query$/ },
  { id: "tanstack-router", dependencies: /^@tanstack\/react-router$/ },
  { id: "vite", dependencies: /^vite$/ },
  { id: "expo", dependencies: /^expo$/ },
  { id: "react-native", dependencies: /^react-native$/ },
  { id: "electron", dependencies: /^electron$/ },
  { id: "supabase", dependencies: /^@supabase\/supabase-js$/ },
  { id: "prisma", dependencies: /^(prisma|@prisma\/client)$/ },
  { id: "drizzle", dependencies: /^drizzle-orm$/ },
  { id: "github-actions", paths: /^\.github\/workflows\/[^/]+\.ya?ml$/ },
  { id: "docker", paths: /(^|\/)(Dockerfile|docker-compose[\w.-]*\.ya?ml)$/ },
  { id: "swift", paths: /\.swift$/ },
  { id: "cpp", paths: /\.(cpp|cc|hpp)$/ },
  { id: "python", paths: /(\.py|(^|\/)pyproject\.toml)$/ },
  { id: "go", paths: /(^|\/)go\.mod$/ },
  { id: "rust", paths: /(^|\/)Cargo\.toml$/ },
];

export type Confidence = "low" | "medium" | "high";

export interface ObservedTechnology {
  id: string;
  repoCount: number;
  confidence: Confidence;
  provenance: "observed";
  repos: string[];
}

export function detectTechnologies(repository: RepositorySnapshot): string[] {
  const dependencies = repository.packages.flatMap((manifest) => manifest.dependencies);
  return TECHNOLOGY_RULES.filter(
    (rule) =>
      (rule.dependencies && dependencies.some((name) => rule.dependencies!.test(name))) ||
      (rule.paths && repository.paths.some((path) => rule.paths!.test(path))),
  ).map((rule) => rule.id);
}

export function aggregateTechnologies(repositories: RepositorySnapshot[]): ObservedTechnology[] {
  const reposByTechnology = new Map<string, string[]>();
  repositories.forEach((repository) =>
    detectTechnologies(repository).forEach((id) => reposByTechnology.set(id, [...(reposByTechnology.get(id) ?? []), repository.name])),
  );

  return [...reposByTechnology]
    .map(([id, repos]) => ({ id, repoCount: repos.length, confidence: confidenceFor(repos.length), provenance: "observed" as const, repos }))
    .sort((a, b) => b.repoCount - a.repoCount || TECHNOLOGY_RULES.findIndex((r) => r.id === a.id) - TECHNOLOGY_RULES.findIndex((r) => r.id === b.id));
}

function confidenceFor(repoCount: number): Confidence {
  if (repoCount >= 3) return "high";
  if (repoCount === 2) return "medium";
  return "low";
}
