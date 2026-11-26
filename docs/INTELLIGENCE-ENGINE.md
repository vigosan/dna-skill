# Intelligence engine

> Status: **first slice implemented** (2026-11-25): A1, A2 (paths and `package.json` only), A3 (finding the files, not reading them) and B (technologies). Run it with `pnpm dna:read <username>`.

## Implemented so far, and how it differs from the plan below

| Piece | Where | Simplification, to revisit |
|---|---|---|
| A1 selection | `features/analysis/select.ts` | Owned public repos only; ranked by `pushedAt` as a stand-in for own-commit recency until attribution (A2 commit stats) exists. Window 24 months, default 12 repos (`--max`) |
| A2 snapshot | `lib/github/collect.ts` | Plain `fetch` to the REST API and raw.githubusercontent.com, by design (no Octokit, no GitHub App). Reads the file tree and up to 10 `package.json` files per repo; stores dependency names only, never file contents |
| A3 agent instructions | `features/analysis/detectors/agent-instructions.ts`, `instructions/clean.ts`, `instructions/extract.ts` | Finds CLAUDE.md, AGENTS.md, SKILL.md, `.cursor/rules` and `dot_claude/` (chezmoi, scope global). Cleans generated blocks, import lines and secrets, caps at 16 KB, then one Claude call extracts rules, merging the same rule from several files; rules citing unknown sources and one-project facts are dropped. No prioritisation yet |
| C2 contradictions | `features/analysis/instructions/conflicts.ts` | A second Claude call compares the extracted rules and returns contradictions as interview questions (topic, question, 2–4 options, the rules involved). Questions citing unknown rules or fewer than two are dropped; clashes with global rules come first; capped at 6. `dna:read --rules` asks them in the terminal (option number, enter to skip); `instructions/interview.ts` turns answers into `confirmedPreferences`, skips into `uncertainties`, and sets aside the rules of every question (answered or skipped) so neither side of a contradiction reaches the DNA or skills. Saved inside `~/.dna/<user>/developer-dna.json`; previous answers are not reused yet |
| B technologies | `features/analysis/detectors/technologies.ts` | Rules as data over dependencies and paths. Confidence from repo counts only (1 low, 2 medium, 3+ high); the 6-month spread rule is not applied |
| D assembly | `features/analysis/assemble.ts` | Builds a `PublishedDna` (validated, fails loudly): interview answers first, then written rules minus the ones an answer settled, each citing its file; skipped questions as uncertainties. Display name is the username. Without an AI call it says rules were not read. `dna:read` writes it to `~/.dna/<user>/developer-dna.json` |
| E archetype | `features/archetypes/classify.ts` | Three archetypes with criteria over technologies so far (Quality Guardian, Automation Wizard, Polyglot); everything else falls back to The Full Stack Explorer with the “not enough evidence” note. @vigosan gets Polyglot, the reviewed DNA's secondary |
| F skills | `features/skills/` | One skill so far, `<user>-methodology`: a third Claude call rewrites interview answers and unsettled rules as imperative instructions (lines that still describe the person, or cite unknown statements, are dropped); rendered with the precedence block, interview answers, rules grouped by category, and an "ask before assuming" line per open question; validated against the Agent Skills spec (name = dir, description, no `allowed-tools`, < 500 lines). `dna:read --rules` writes it with `manifest.json` to `~/.dna/<user>/dna-skills/`. No registry entries, specialised skills or `references/evidence.md` yet |
| Draft + comparison | `features/analysis/draft.ts`, `scripts/read-dna.mts` | Prints the draft and compares it with `profiles/<username>` when one exists |

**First result (@vigosan, recorded in `tests/fixtures/github/vigosan.json`):** all 10 technologies of the hand-reviewed DNA found, 9 with the same repo count. The one difference (GitHub Actions 4 vs 5) is the selection window: the manual review included `vinyl-finder`, pushed 17 days before the 24-month window. It also finds 9 agent instruction files.

The engine turns a GitHub account into a validated [Developer DNA](./DEVELOPER-DNA.md). It is plain TypeScript in `src/features/analysis/*`, with no dependency on Next.js, the database or a specific AI provider. Each stage is a pure-ish function with typed input/output, so it can be unit-tested with recorded GitHub fixtures.

**Rule of thumb: deterministic first, LLM last.** Detecting “uses Vitest” never needs an LLM. The LLM is only used to *interpret* evidence already collected (naming conventions, error-handling style, architectural intent) and to write prose, and its output is validated against the evidence.

## Pipeline

```
A. Collect ─► B. Detect (deterministic) ─► C. Interpret (LLM, bounded) ─► D. Assemble DNA ─► E. Classify archetype ─► F. Match & generate skills
   GitHub         signals + evidence          patterns + uncertainties       Zod-validated       rules, no LLM            registry templates + LLM
```

Each stage reports its status to the terminal app, which shows that real status. Partial results (repos found, technologies) are shown as soon as their stage completes.

| UI stage | Engine stage |
|---|---|
| Discovering repositories | A1 |
| Mapping technologies | A2 + B |
| Identifying engineering patterns | C |
| Matching relevant skills | E + F1 |
| Generating your Developer DNA | D |
| Creating your personalized skills | F2 |

## A. Collection (GitHub, read-only)

All calls go through `lib/github` with plain `fetch`. The terminal app uses the user's `gh` token, which also unlocks their private repos.

**A1. Repository selection**, one GraphQL query:
- Profile metadata, owned repos plus repos contributed to (`contributionsCollection`, `repositoriesContributedTo`).
- Per repo: `isFork`, `isArchived`, `isTemplate`, stars, `pushedAt`, primary language, languages by bytes, default branch HEAD SHA, description, topics.
- Ranking: own commits in the last 24 months (weighted by recency) > stars. Keep the **top 12** (configurable `ANALYSIS_MAX_REPOS`).
- Excluded and why (forks without own commits, archived > 3y, empty) → `scope.reposExcluded`.

**A2. Repository snapshot**, per selected repo, cached by `(repo, headSha)`:
- `git/trees/{sha}?recursive=1` → path list only (structure signals, no contents).
- Fetch only an **allowlist** of files, each truncated to 16 KB: manifests (`package.json`, `pyproject.toml`, `Gemfile`, `go.mod`, `Cargo.toml`, `composer.json`…), tool configs (`tsconfig`, `eslint`, `biome`, `vitest`/`jest`/`playwright` configs, `tailwind`, `drizzle`/`prisma` schema paths), `Dockerfile`, `docker-compose*`, `.github/workflows/*.yml`, `Makefile`, README (first 8 KB), `ARCHITECTURE.md`/`docs/adr/*` (titles + first section), agent files (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules`, `SKILL.md`).
- Up to **6 representative source files** per repo, chosen by heuristics (entry points, a component, a route/handler, a test). Size caps; no generated, vendored, minified, lockfile or binary paths (deny-list + `linguist-generated` attributes).
- **Attribution data**: commit counts by author on the default branch (`/stats/contributors`, falls back to sampled commit list), user's merged PRs and review comments in the window (GraphQL, capped at 50 each, metadata + first 500 chars of review bodies).

Every fetched text goes through the **secret scanner** before it is stored or sent anywhere (see [SECURITY.md](./SECURITY.md)). Raw file contents are kept only in the job's working cache (TTL 24 h), never in the DNA.

**A3. Developer-authored instructions (highest signal).** Every CLAUDE.md, AGENTS.md and SKILL.md found in A2 in an attributable repo is parsed into candidate rules with `provenance: "confirmed"`, because the developer wrote them. Generated boilerplate is detected (framework-injected blocks such as `nextjs-agent-rules`, Expo templates) and down-weighted. When the developer signs in, they can also paste or upload their global agent instructions.

## B. Deterministic detection

A rule engine maps raw facts to `Evidence` items. Rules are data (`src/features/analysis/detectors/*.ts`), for example:

```ts
{ signal: "dep:vitest", category: "testing", match: deps("vitest"), describe: "Uses Vitest as test runner" }
{ signal: "test:colocated", category: "testing", match: paths(/\.test\.[jt]sx?$/, { nextToSource: true }), describe: "Co-locates tests with source files" }
{ signal: "ci:gha-test", category: "workflow", match: workflowRuns(/test|vitest|jest|pytest/), describe: "Runs tests in GitHub Actions" }
```

Output: `Evidence[]` with `sources` and `attribution` set from A2. Technologies are aggregated across repos into `Technology` with `repoCount`, `firstSeen`, `lastSeen`. **Confidence bands are computed here**, from counts, not by the LLM.

This stage covers languages, frameworks, databases, test tooling, CI/CD, containerisation, deployment targets, linting/formatting, monorepo tooling, and presence of agent instructions. In practice it's most of what the card and archetype need, at zero LLM cost.

## C. LLM interpretation (bounded)

Only for questions rules can't answer: naming conventions, error-handling strategy, component/module boundaries, API style, documentation habits, review priorities (from review comments), stated principles (from existing CLAUDE.md/AGENTS.md).

- **Input:** a compact, per-repo *evidence pack*: detected signals, directory outline (depth ≤ 3), the ≤ 6 sampled files, the user's review comments, agent instructions. Content is wrapped in delimiters and labelled as untrusted data (see prompt-injection defences in SECURITY.md).
- **One call per repo** (parallel, small/fast model), then **one synthesis call** across repos (stronger model) that merges, deduplicates and assigns `Pattern` + `Uncertainty`.
- **Output:** structured via the AI SDK's `generateObject` with a Zod schema. Every pattern must cite `evidenceIds` that exist in stage B or reference a `SourceRef` from the pack. Post-validation drops anything that cites unknown ids or attributions below `contributor`.
- LLM-only patterns start at `confidence: "low"`, `provenance: "inferred"`; they reach `medium` only if repeated in ≥ 2 attributable repos.
- **Token budget** per analysis (`ANALYSIS_TOKEN_BUDGET`, default 120k input). Evidence packs are trimmed lowest-priority first when over budget.

Provider (decided 2026-11-26): the Claude API through the AI SDK's Anthropic provider, `ANTHROPIC_API_KEY`. `lib/ai/models.ts` maps roles to models (`extract` → Claude Haiku 5.5, `synthesize` → Claude Sonnet 5.5) and estimates cost from tokens. For local testing, `DNA_AI=local` (or `dna:read --local`) runs the same calls through Claude Code with the developer's own subscription, with no tools enabled; it is never used in production. Engine code takes a `LanguageModel`, so switching providers stays a config change.

## D. Assemble DNA

Merge B + C into `DeveloperDNA`, compute `scope.limitations` (e.g. “Only public repositories”, “3 of 12 repos had < 10 own commits”, “No test files found”), validate with Zod, compute `fingerprintSeed`. Failure to validate fails the job loudly. We never silently fill gaps.

## C2. Interview (MVP)

Before skills are generated, `uncertainties` with the highest impact (contradictions between repos, conflicts between written rules and observed code, missing scope) become 4–6 multiple-choice questions. Answers are stored as `confirmedPreferences` and override observed patterns. Anonymous visitors can skip it; the skill then says which rules are unconfirmed.

## E. Archetype classification (no LLM)

Each archetype in `src/features/archetypes/catalog.ts` declares transparent criteria over DNA features:

```ts
{
  id: "automation-wizard",
  name: "The Automation Wizard",
  criteria: [
    { id: "ci-everywhere", describe: "CI workflows in most attributable repos", test: f => f.share("ci:*") >= 0.6 },
    { id: "scripts", describe: "Makefiles, task runners or bots", test: f => f.repos("tool:make|tool:just|bot:*") >= 2 },
  ],
  minMatched: 2,
}
```

Score = number of matched criteria weighted by the evidence confidence. Highest wins; ties broken by a fixed archetype order. The profile shows **which criteria matched, with links to evidence**: that's the “why”. If nothing meets `minMatched`, the result is **The Full Stack Explorer** with an explicit “not enough evidence for a more specific archetype” note. Owners can override after claiming (`overriddenByUser: true`).

## F. Skill matching and generation

See [SKILL-REGISTRY.md](./SKILL-REGISTRY.md). In short:
1. **Match:** each registry entry declares required signals and a minimum confidence. Entries that don't meet them are marked `insufficient-evidence` and are not generated.
2. **Generate:** template base instructions + personalisation slots filled from patterns/preferences. The LLM writes the personalised section, constrained to cited evidence ids.
3. **Validate:** spec validator (frontmatter, name ↔ dir, < 500 lines), the “actionable, not descriptive” linter, secret scan, private-data leak check.

## Caching and incremental analysis

| Cache | Key | TTL |
|---|---|---|
| GitHub responses | URL + ETag | conditional requests (304s are free of rate limit) |
| Repo snapshot + stage B evidence | `repo@headSha` + `DETECTOR_VERSION` | until HEAD changes |
| Stage C per-repo interpretation | `repo@headSha` + evidence-pack hash + `PROMPT_VERSION` + model id | until any part changes |
| Whole analysis | `username` + sorted `repo@headSha[]` + config hash | returns existing DNA version, no new job |

Re-analysing an unchanged account costs zero LLM tokens. Concurrent requests for the same username join the running job (dedup on the job key).

## Cost model (to be measured, not promised)

- Stages A, B, D, E: GitHub API calls only (~40–80 requests for 12 repos, cached).
- Stage C: ≤ 12 small-model calls + 1 synthesis call, bounded by the token budget.
- Stage F: one write call per generated skill (typically 2–5).
- Every LLM call records tokens and an estimated cost; a global daily cap (`AI_DAILY_SPEND_LIMIT_USD`) makes new jobs fail fast with a clear “we're over capacity today” message instead of overspending.

The target is **≤ $0.10 per fresh analysis**. It gets validated in Phase 2 with real runs before launch.

## Testing the engine

- Recorded GitHub fixtures (sanitised JSON) for ~10 real public accounts of different shapes: polyglot, single-repo, mostly forks, empty, org-heavy, huge monorepo.
- Unit tests per detector rule and per archetype criterion.
- Stage C tested with a fake model returning fixed objects (validation, budget trimming, dropping of uncited claims).
- A small **golden set** with human-reviewed expected DNA highlights, run on prompt/model changes.
