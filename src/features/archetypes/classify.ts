interface Features {
  reposAnalysed: number;
  technologies: { id: string; repos: string[] }[];
}

interface Criterion {
  describe: string;
  evidence: (features: Features) => string[];
  test: (evidence: string[], features: Features) => boolean;
}

interface ArchetypeRule {
  id: string;
  criteria: Criterion[];
  minMatched: number;
}

const TEST_RUNNERS = ["vitest", "jest", "playwright"];
const ECOSYSTEMS = ["typescript", "swift", "cpp", "python", "go", "rust"];

const reposUsing = (ids: string[]) => (features: Features) => [
  ...new Set(features.technologies.filter((technology) => ids.includes(technology.id)).flatMap((technology) => technology.repos)),
];
const most = (evidence: string[], features: Features) => evidence.length > features.reposAnalysed / 2;
const atLeast = (count: number) => (evidence: string[]) => evidence.length >= count;

const RULES: ArchetypeRule[] = [
  {
    id: "quality-guardian",
    criteria: [
      { describe: "Tests in most repositories", evidence: reposUsing(TEST_RUNNERS), test: most },
      { describe: "End-to-end tests in 2 or more repositories", evidence: reposUsing(["playwright"]), test: atLeast(2) },
    ],
    minMatched: 2,
  },
  {
    id: "automation-wizard",
    criteria: [
      { describe: "CI workflows in most repositories", evidence: reposUsing(["github-actions"]), test: most },
      { describe: "Containers in 2 or more repositories", evidence: reposUsing(["docker"]), test: atLeast(2) },
    ],
    minMatched: 2,
  },
  {
    id: "polyglot",
    criteria: [
      {
        describe: "Works in 3 or more language ecosystems",
        evidence: (features) => ECOSYSTEMS.filter((id) => features.technologies.some((technology) => technology.id === id)).toSorted(
          (a, b) => features.technologies.findIndex((t) => t.id === a) - features.technologies.findIndex((t) => t.id === b),
        ),
        test: atLeast(3),
      },
    ],
    minMatched: 1,
  },
];

export function classifyArchetype(features: Features) {
  const scored = RULES.map((rule) => ({
    id: rule.id,
    minMatched: rule.minMatched,
    reasons: rule.criteria.flatMap((criterion) => {
      const evidence = criterion.evidence(features);
      return criterion.test(evidence, features) ? [{ criterion: criterion.describe, evidence }] : [];
    }),
  }))
    .filter((candidate) => candidate.reasons.length >= candidate.minMatched)
    .toSorted((a, b) => b.reasons.length - a.reasons.length);

  if (scored.length === 0) {
    return { primary: "full-stack-explorer", reasons: [{ criterion: "Not enough evidence for a more specific archetype", evidence: [] }] };
  }
  return { primary: scored[0].id, secondary: scored[1]?.id, reasons: scored[0].reasons };
}
