# Skill registry and generation

> Status: **planned** (Phase 0). Spec reviewed on 2026-11-24 against agentskills.io/specification.

## Target format: open Agent Skills spec

What we must produce (from agentskills.io/specification):

- A skill is a directory containing `SKILL.md`; optional `scripts/`, `references/`, `assets/`.
- `SKILL.md` = YAML frontmatter + Markdown body.
  - `name` (required): 1–64 chars, `a-z0-9` and `-`, no leading/trailing or consecutive hyphens, **must equal the directory name**.
  - `description` (required): 1–1024 chars, says what the skill does **and when to use it**.
  - `license`, `compatibility` (≤ 500 chars), `metadata` (string → string map), `allowed-tools` (experimental) are optional.
- Progressive disclosure: metadata ≈ 100 tokens always loaded; body < 5,000 tokens recommended and **< 500 lines**; reference files one level deep.
- Reference validator: `skills-ref validate ./skill-dir` (agentskills/agentskills repo). We run an equivalent Zod validator at generation time and `skills-ref` in CI on golden outputs.

DevDNA uses `metadata` for provenance:

```yaml
metadata:
  generator: "devdna"
  devdna-version: "1.2"            # DNA version it was generated from
  devdna-profile: "https://dna.vicent.io/@username"
  devdna-registry-id: "frontend-react"
```

We never emit `allowed-tools` (generated skills should not pre-approve tool execution) and never emit `scripts/`.

## Registry entry

Lives in `src/features/skill-registry/entries/*.ts`, typed and validated with Zod:

```ts
export const SkillRegistryEntry = z.object({
  id: z.string(),                         // "frontend-react", also the output dir name
  category: z.enum(["frontend", "backend", "architecture", "quality", "devops", "product"]),
  title: z.string(),
  description: z.string().max(1024),      // template for the SKILL.md description
  signals: z.array(z.string()),           // detector signals that make it relevant, e.g. ["dep:react", "file:*.tsx"]
  requires: z.object({
    minAttributableRepos: z.number().int(),
    minConfidence: z.enum(["low", "medium", "high"]),
    anyOfPatterns: z.array(z.string()).optional(),
  }),
  baseInstructions: z.string(),           // foundational, non-personal guidance (Markdown)
  slots: z.array(z.object({               // personalisation parameters
    id: z.string(),                       // "testing", "state", "styling", "naming"
    patternCategories: z.array(z.string()),
  })),
  formats: z.array(z.enum(["agent-skills", "claude-code", "codex"])),
  source: z.object({ origin: z.enum(["devdna", "adapted"]), url: z.string().url().optional(), license: z.string() }),
});
```

Initial catalog (MVP ships a subset; the rest is roadmap):

| Category | MVP entries | Later |
|---|---|---|
| Meta | `developer-methodology` (always generated if ≥ 1 attributable repo) | — |
| Frontend | `frontend-react`, `frontend-typescript`, `frontend-tailwind` | Next.js, Vue, accessibility, state management |
| Backend | `backend-node`, `backend-python`, `backend-ruby` | REST/GraphQL design, auth, DB design |
| Architecture | `architecture` | DDD, event-driven, modular monolith |
| Quality | `testing`, `code-review` | security, performance, refactoring |
| DevOps | `devops-docker`, `devops-github-actions` | Vercel, observability |
| Product | `product-engineering` | SaaS, prototyping |

### Sources and licenses

Base instructions are written by DevDNA (MIT). When an entry adapts content from a public skill (e.g. found via skills.sh), `source.origin = "adapted"`, the upstream URL and license are recorded, and the license is checked for compatibility before inclusion. Popularity is not a quality signal: each base instruction set is reviewed by hand.

## Matching

```
relevant(entry) = signals present in ≥ requires.minAttributableRepos repos
                  AND aggregated confidence ≥ requires.minConfidence
                  OR user explicitly requested it
```

React in one `package.json` matches `frontend-react` at `low` confidence. That's enough to *recommend* the skill but not to generate it unless the entry's threshold is `low`. MVP thresholds: methodology `low`, specialised skills `medium`.

## Generated SKILL.md shape

```markdown
---
name: frontend-react
description: React + TypeScript component conventions for @username's projects. Use when creating or modifying React components, hooks or UI tests in a project that does not define stricter conventions.
license: MIT
metadata:
  generator: devdna
  devdna-version: "1.2"
  devdna-profile: https://dna.vicent.io/@username
---

# Frontend (React)

## Precedence
1. The current project's own conventions (CLAUDE.md, AGENTS.md, lint config, existing code) win over this skill.
2. Confirmed preferences below win over observed patterns.
3. Observed patterns are defaults, not rules. Deviate when the project requires it.

## Confirmed preferences
- Keep components small and single-purpose; extract a hook when state logic exceeds a few lines.

## Observed defaults
- Co-locate tests next to components as `*.test.tsx` and run them with Vitest. (observed in 4 repos)
- Style with Tailwind utility classes; avoid CSS modules unless the project already uses them. (observed in 3 repos)

## Baseline practices
…registry base instructions…

## When not to apply
- Projects with an established design system or different test runner: follow theirs.
```

Evidence details (repo names, file paths) go in `references/evidence.md` only for **public** evidence; private-derived lines keep the instruction but drop the source.

## Making skills genuinely useful

The failure mode of this product is skills that *describe* a developer instead of *instructing* an agent. Guards:

1. **Imperative-only linter.** Every bullet in personalised sections must start with a verb or a condition (“When…”, “Prefer…”, “Use…”, “Avoid…”). Sentences like “This developer uses…” / “The user likes…” fail validation and get regenerated once, then dropped.
2. **Precedence block is mandatory.** Personal preferences never override the project in front of the agent.
3. **Evidence threshold per bullet.** Personalised bullets need `medium`+ confidence or a confirmed preference; `low` items go to `uncertainties` (future interview), not into the skill.
4. **Size discipline.** Methodology ≤ 150 lines, specialised ≤ 120 lines; long material → `references/`.
5. **Behavioural eval (Phase 2).** For 3 golden profiles, run Claude Code on a fixed small task in a sample repo with and without the generated skill. Check that the diff follows the observed conventions (test placement, naming, styling). That is the real usefulness test, and its results get published in the docs.
6. **Dogfooding:** the first golden profile is the author's own GitHub.

## Package and installation

```
devdna-skills/
  developer-methodology/SKILL.md
  developer-methodology/references/engineering-principles.md
  frontend-react/SKILL.md
  …
  manifest.json          # { dnaVersion, generatedAt, profile, skills: [{ name, registryId, confidence, evidenceCount }] }
```

Install instructions shown in the UI:
- Claude Code: unzip into `~/.claude/skills/` (personal) or `.claude/skills/` (project).
- Codex and other agents: per-agent paths, kept in `src/config/agents.ts` and verified before launch.
- Future: `npx devdna install username` (package name availability to be checked; not in MVP).
