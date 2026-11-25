# Architecture

> Status: **planned** (Phase 0). Nothing below is implemented yet.

## Shape

A **modular monolith**: one Next.js app on Vercel, one Postgres database, one background-job runner. No Redis, vector DB or microservices. Postgres covers queues for state, caching and rate limiting at MVP scale.

```
Browser ──► Next.js (App Router, RSC) ──► features/* (domain, framework-free)
                 │                               │
                 │ route handlers /api/*         ├─► lib/github (Octokit, GitHub App)
                 │ next/og cards                 ├─► lib/ai (AI SDK → Claude API)
                 ▼                               └─► lib/db (Drizzle → Neon Postgres)
            Inngest functions (analysis pipeline, steps = engine stages)
```

## Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript strict | Version pinned at scaffold time; follow bundled docs in `node_modules/next/dist/docs/` |
| Styling | Tailwind CSS v4, CSS variables for themes, shadcn/ui primitives only where useful | Geist + Geist Mono via `next/font` |
| Icons | Lucide | |
| Validation | Zod | Shared schemas in `src/schemas` |
| DB | Neon Postgres (Vercel Marketplace) + Drizzle ORM + drizzle-kit migrations | |
| Auth | Auth.js with the **GitHub App's** OAuth credentials | Sign-in = user-to-server token; repo access = installation tokens |
| GitHub | Octokit (`@octokit/app`, GraphQL + REST) | |
| Jobs | Inngest | Each pipeline stage is an Inngest step: retries, concurrency keys, progress |
| AI | Vercel AI SDK + Anthropic provider (Claude API) | Roles mapped in `lib/ai/models.ts`; local runs can use Claude Code with a personal subscription (`DNA_AI=local`) |
| Cards | `next/og` (Satori) `ImageResponse` | Deterministic, no image generation models |
| Analytics | Vercel Web Analytics + own `events` table for funnel events | |
| Tests | Vitest (unit/integration), Playwright (E2E + visual screenshots) | |
| Hosting | Vercel (Fluid Compute, Node.js runtime) | |

### Open decision flagged

- **Inngest vs Vercel Workflow.** The spec names Inngest; Vercel Workflow (GA) would remove a third-party account and is native to the host. Both fit the step model. The plan assumes **Inngest** per the spec; switching only touches `src/jobs/`.

## Project structure

```
src/
  app/                       # routes only: thin, call features/*
  components/{ui,landing,dna,skills,sharing,dashboard,theme}
  features/
    github/                  # collection (stage A)
    analysis/                # detectors (B), interpretation (C), assembly (D), pipeline orchestration
    developer-dna/           # schema, projections, diff, fingerprint seed
    archetypes/              # catalog + classifier (E)
    skill-registry/          # entries
    skill-generation/        # matching, rendering, validation, zip (F)
    social-cards/            # card layouts (pure JSX for Satori)
    fingerprint/             # deterministic geometry, shared by React and Satori
  lib/{ai,github,db,auth,security,analytics}
  jobs/                      # Inngest client + functions (orchestration only)
  schemas/  config/  types/
tests/                       # e2e (Playwright), fixtures (recorded GitHub data)
```

`features/*` never imports from `app/`, `components/` or `next/*`. That's what makes the engine testable in isolation.

## Routes

Next.js treats `@folder` as a **parallel-route slot**, so `/@username` cannot be a folder. It is a rewrite in `next.config.ts`:

```ts
async rewrites() {
  return [
    { source: "/@:username", destination: "/u/:username" },
    { source: "/@:username/:path*", destination: "/u/:username/:path*" },
  ];
}
```

| Route | Purpose | MVP |
|---|---|---|
| `/` | Landing | ✓ |
| `/analysis/[jobId]` | Live progress → result for that job (unlisted, `noindex`) | ✓ |
| `/@username` (`/u/[username]`) | Published profile (only if owner published) | ✓ |
| `/@username/skills` | Skill previews + downloads | ✓ |
| `/@username/card` | Card variants + download + embed snippets | ✓ |
| `/dashboard`, `/dashboard/{repositories,skills,history,settings}` | Owner area | ✓ basic |
| `/docs`, `/privacy`, `/terms` | Static (MDX) | ✓ |
| `/explore`, `/compare` | Published profiles directory, comparisons | later |

`/analyze` from the spec is dropped: the landing form posts directly and redirects to `/analysis/[jobId]`.

| API | Method | Purpose |
|---|---|---|
| `/api/analyze` | POST | Validate username → dedupe/create job → enqueue → `{ jobId }` |
| `/api/analysis/[jobId]` | GET | Job status, stages, partial results (polled every ~1.5 s) |
| `/api/card/[username]` | GET | PNG card; `?format=x\|og\|square&theme=dark\|light`; published profiles only |
| `/api/badge/[username]` | GET | Small SVG badge; published profiles only |
| `/api/skills/[username]` | GET | ZIP (or `?skill=name` single SKILL.md) |
| `/api/github/webhook` | POST | Installation events (MVP); push events (Living Skills, later) |
| `/api/inngest` | — | Inngest handler |

Polling instead of SSE/WebSockets: one cheap indexed read every 1.5 s for ~30–90 s is simpler and good enough.

## Anonymous vs claimed: the key product/privacy boundary

The spec wants no-signup value **and** owner consent for public profiles. Resolution:

1. Anyone can analyse any public username. The result lives at `/analysis/[jobId]`: **unlisted, `noindex`**, expires after 14 days. Anyone with the link can see it, the same as the underlying public GitHub data.
2. On that page, anyone can preview skills, download them, and download the card PNG.
3. **Publishing** (`/@username`, embeddable card/badge URLs, share-to-X with a profile link) requires signing in as that GitHub user. Share buttons on an unclaimed result trigger “Sign in with GitHub to publish and share” (one OAuth round-trip).
4. Owners can delete stored results for their username at any time, including anonymous ones.

The trade-off: a sign-in step before the first share costs some virality but keeps “public profile ⇒ owner consented” strictly true. Flagged in ROADMAP as a metric to watch (claim-before-share drop-off).

## Data model (Drizzle, Postgres)

```
users(id, github_id unique, username, display_name, avatar_url, created_at, deleted_at)
github_installations(id, user_id, installation_id, account_login, permissions jsonb, suspended_at)
repository_authorizations(id, user_id, installation_id, repo_full_name, repo_id, private bool, included bool)
analysis_jobs(id, github_id, username, requested_by_user_id null, cache_key, status, stage, stages jsonb,
              partial jsonb, error jsonb, tokens_in, tokens_out, cost_usd, created_at, finished_at, expires_at)
repository_snapshots(id, repo_id, repo_full_name, head_sha, detector_version, facts jsonb, created_at)
                     -- facts = paths, manifest summaries, counts; never full file contents
evidence(id, dna_version_id, ev_key, category, signal, description, sources jsonb, attribution, visibility, observed_at)
dna_versions(id, github_id, user_id null, version, schema_version, dna jsonb, public_dna jsonb,
             fingerprint_seed, job_id, created_at, published_at null)
dna_diffs(id, from_version_id, to_version_id, diff jsonb, summary)
confirmed_preferences(id, user_id, statement, scope, question, visibility, created_at)
generated_skills(id, dna_version_id, registry_id, name, version, content text, references jsonb,
                 status ('draft'|'approved'|'rejected'), validation jsonb, created_at)
profiles(user_id pk, visibility ('private'|'public'), published_dna_version_id, archetype_override, updated_at)
events(id, type, username null, job_id null, ref text null, props jsonb, created_at)
                     -- analysis_started/completed, card_rendered, share_clicked, skill_downloaded, profile_claimed …
referrals(id, ref_code, source_username, landing_path, created_at)
rate_limits(key, window_start, count)   -- per IP / per user / per username, Postgres-backed
```

The archetype and skill registry catalogs are **code** (versioned in git), not tables. Only their ids are stored. The DNA JSON is stored whole (immutable, validated) plus `evidence` rows for querying.

**Retention:** `analysis_jobs.partial` and working caches 24 h; unclaimed `dna_versions` 14 days; repository snapshots 30 days unless referenced by a published version; events 13 months, no IPs stored (hashed with a daily salt for rate limits only).

## Helix (signature visual)

A DNA double helix drawn as particles on a `<canvas>`:

- `features/helix/helix.ts`: `createParticles(seed)` (strand dots, base-pair glyphs and bond dots; the seed sets the base sequence) and `project(particle, angle, box)` → screen position and depth.
- `features/helix/physics.ts`: `settle` (a critically damped spring pulling each particle home) and `repel` (cursor force with quadratic falloff).
- `<HelixCanvas>`: particles assemble from a scatter on load, the helix rotates slowly, and the cursor scatters particles, which settle back. It pauses offscreen; reduced motion draws one still frame.
- `features/helix/from-dna.ts`: `helixFromDna(dna)` turns a public DNA into the helix's seed and bases (see DEVELOPER-DNA.md, “The helix is the DNA”). Profiles and cards draw that; the landing spells the typed username.
- Social cards render a still frame with Satori (SVG circles + text).

## Theming: light and dark

Dark-first brand, full light mode. Implementation:

- Semantic CSS variables (`--bg`, `--surface`, `--border`, `--text`, `--muted`, `--accent`, `--accent-fg`, `--success`, `--fp-stroke`) defined for `:root[data-theme="dark"]` and `:root[data-theme="light"]`; Tailwind v4 `@theme inline` maps them to utilities (`bg-bg`, `text-muted`…). Components never hard-code hex values.
- Default follows the OS (`prefers-color-scheme`), falling back to dark; a header toggle (system / light / dark) persists in `localStorage`. A tiny blocking inline script (or `next-themes`) sets `data-theme` before paint to avoid flashes.
- Values in [design/THEMES.md](./design/THEMES.md). Light mode uses a darker violet so text and buttons keep WCAG AA contrast.
- Cards render in both themes (`?theme=`). README embed snippet uses `<picture>` with `prefers-color-scheme` so it matches GitHub's theme.
- Playwright visual tests capture every key page in both themes at desktop and mobile widths.
