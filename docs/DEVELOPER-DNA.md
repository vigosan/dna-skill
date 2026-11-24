# Developer DNA — canonical schema

> Status: **planned** (Phase 0). Nothing below is implemented yet.

The Developer DNA is the single source of truth. Profiles, cards, the fingerprint, skills, comparisons and version history are all *projections* of a DNA version. Generated Markdown is never the primary model.

## Principles

1. **Every claim points to evidence.** Any trait, pattern or preference has `evidenceIds` that resolve to concrete source references.
2. **Provenance is explicit.** Each item says whether it was `observed`, `inferred`, `confirmed` by the developer, or is a `generic` recommendation.
3. **No scores pretending to be measurements.** No “React: 87%”. We store counts, coverage and confidence bands that can be explained in one sentence.
4. **Immutable versions.** A DNA version never changes after it is created. Edits and confirmations produce a new version.
5. **Visibility per item.** Anything derived from a private repository is `private` and can never reach a public projection.

## Confidence

Confidence is a band, not a percentage:

| Band | Rule (initial, tunable) |
|---|---|
| `low` | Seen in one attributable repository, or only inferred by the LLM |
| `medium` | Seen in ≥ 2 attributable repositories, or 1 repo with strong signals (config + code + tests) |
| `high` | Seen in ≥ 3 attributable repositories over ≥ 6 months, or explicitly confirmed by the developer |

## Attribution

A repository's decisions are only attributed to a developer when the evidence supports it:

| Attribution | Rule |
|---|---|
| `primary` | Owner (or org member) **and** authored ≥ 50% of default-branch commits in the analysed window |
| `significant` | Authored ≥ 20% of commits, or ≥ 10 merged PRs |
| `contributor` | Authored commits/PRs below the thresholds; only file-level evidence they touched counts |
| `none` | Forks without own commits, starred/template repos, tutorials with no changes |

Forks without own commits are discarded. Repos detected as tutorials, coursework or templates (name/README heuristics plus low own-commit count) are kept as `experiment` and down-weighted.

## Schema (TypeScript + Zod)

Lives at `src/features/developer-dna/schema.ts`. This listing is the contract; it gets versioned with `schemaVersion`.

```ts
import { z } from "zod";

export const Provenance = z.enum(["observed", "inferred", "confirmed", "generic"]);
export const Confidence = z.enum(["low", "medium", "high"]);
export const Visibility = z.enum(["public", "private"]);
export const ValidationStatus = z.enum(["unreviewed", "accepted", "rejected", "edited"]);

export const SourceRef = z.object({
  repo: z.string(),                       // "owner/name"
  path: z.string().optional(),            // file path, never file contents
  ref: z.string().optional(),             // commit SHA the observation was made at
  kind: z.enum(["file", "manifest", "config", "workflow", "commit", "pull_request", "review", "readme", "agent_instructions"]),
  url: z.string().url().optional(),
});

export const Evidence = z.object({
  id: z.string(),                         // "ev_..." stable within a DNA version
  category: z.string(),                   // e.g. "testing", "state-management"
  signal: z.string(),                     // machine id, e.g. "dep:vitest", "file:playwright.config"
  description: z.string(),                // human sentence, no code excerpts
  sources: z.array(SourceRef).min(1),
  attribution: z.enum(["primary", "significant", "contributor"]),
  observedAt: z.string().datetime(),
  visibility: Visibility,
});

const Traceable = {
  evidenceIds: z.array(z.string()),
  provenance: Provenance,
  confidence: Confidence,
  visibility: Visibility,
  validation: ValidationStatus,
};

export const Technology = z.object({
  id: z.string(),                         // registry id, e.g. "react", "postgres"
  name: z.string(),
  kind: z.enum(["language", "framework", "library", "database", "infra", "tool"]),
  repoCount: z.number().int(),            // attributable repos only
  firstSeen: z.string().datetime(),
  lastSeen: z.string().datetime(),
  ...Traceable,
});

export const Pattern = z.object({
  id: z.string(),
  category: z.enum([
    "architecture", "code-organization", "naming", "error-handling", "testing",
    "state-management", "api-design", "data", "auth", "security", "dependencies",
    "deployment", "documentation", "workflow", "product",
  ]),
  statement: z.string(),                  // "Co-locates tests next to source files"
  ...Traceable,
});

export const ConfirmedPreference = z.object({
  id: z.string(),
  question: z.string().optional(),        // interview question, if any
  statement: z.string(),
  scope: z.string().optional(),           // "new projects", "frontend", ...
  confirmedAt: z.string().datetime(),
  visibility: Visibility,
});

export const Uncertainty = z.object({
  id: z.string(),
  topic: z.string(),
  observation: z.string(),                // "Uses both Redux and Zustand across repos"
  evidenceIds: z.array(z.string()),
  suggestedQuestion: z.string(),          // feeds the future interview
});

export const ArchetypeAssignment = z.object({
  primary: z.string(),                    // archetype id, e.g. "product-architect"
  secondary: z.string().optional(),
  reasons: z.array(z.object({ criterion: z.string(), evidenceIds: z.array(z.string()) })).min(1),
  overriddenByUser: z.boolean(),
});

export const SkillRecommendation = z.object({
  registryId: z.string(),                 // "frontend-react"
  status: z.enum(["recommended", "insufficient-evidence", "user-requested"]),
  evidenceIds: z.array(z.string()),
  confidence: Confidence,
});

export const AnalysisScope = z.object({
  reposConsidered: z.number().int(),
  reposAnalysed: z.number().int(),
  reposExcluded: z.array(z.object({ repo: z.string(), reason: z.string() })),
  windowStart: z.string().datetime(),
  windowEnd: z.string().datetime(),
  includesPrivate: z.boolean(),
  limitations: z.array(z.string()),       // shown on the profile, always
});

export const DeveloperDNA = z.object({
  schemaVersion: z.literal("1.0"),
  dnaVersion: z.string(),                 // "1.0", "1.1", ...
  createdAt: z.string().datetime(),
  identity: z.object({
    githubId: z.number().int(),           // stable; usernames can change
    githubUsername: z.string(),
    displayName: z.string().nullable(),
    avatarUrl: z.string().url(),
  }),
  archetype: ArchetypeAssignment,
  technologies: z.array(Technology),
  patterns: z.array(Pattern),             // covers architecture, conventions, testing, workflow, product
  confirmedPreferences: z.array(ConfirmedPreference),
  uncertainties: z.array(Uncertainty),
  recommendedSkills: z.array(SkillRecommendation),
  evidence: z.array(Evidence),
  scope: AnalysisScope,
  fingerprintSeed: z.string(),            // sha256 of the public projection; see below
});
export type DeveloperDNA = z.infer<typeof DeveloperDNA>;
```

### Why one `patterns` array instead of the spec's eight separate arrays

The spec sketches `engineeringPatterns`, `architecturePreferences`, `codingConventions`, `testingPractices`, `workflowPreferences`, `productPrinciples`… Those are the same structure with different categories. One array with a `category` enum keeps validation, rendering and diffing in one code path. Views group by category.

`competencies` is dropped as a stored field: a “competency” is a derived view (technology + patterns + confidence) and storing it separately invites invented levels.

## Projections

| Projection | Function | Rule |
|---|---|---|
| Public profile | `toPublicDNA(dna)` | Drops every item with `visibility: "private"`, drops `rejected` items, drops evidence `sources` from private repos |
| Fingerprint seed | `sha256(canonicalJSON(toPublicDNA(dna)))` minus timestamps | Same version → same fingerprint; private data never influences the public graphic |
| Social card | archetype, top 3 technologies by `repoCount`, verified counts (repos analysed, skills generated) | Only counts that exist in `scope` |
| Skills | see [SKILL-REGISTRY.md](./SKILL-REGISTRY.md) | Only `accepted`/`unreviewed` items with confidence ≥ the skill's threshold |
| Comparison | intersection/difference of two public projections | Never ranks |

## Versioning

- `dnaVersion` major bumps on `schemaVersion` change or full re-analysis; minor bumps on incremental updates, confirmations and user edits.
- A `dna_diff` (added/removed/changed items by id) is stored between consecutive versions; it powers history (“v1.1 — Electron patterns detected”) and proposed skill updates.
- Old versions stay readable; only the latest *published* version is public.
