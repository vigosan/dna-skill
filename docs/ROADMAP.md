# Roadmap

Legend: ✅ implemented · 🧪 prototype (mock data, labelled) · 📋 planned

Current state: **Phase 1 in progress.** Landing page done as a prototype; no real analysis, auth or persistence exists yet.

## Phase 0: planning ✅ (docs only)
- Spec reviewed; Agent Skills spec validated (2026-11-24)
- Architecture, DNA schema, engine pipeline, registry, security, theming documented

## Phase 1: product prototype 🧪 (in progress)
Visual source of truth: `docs/design/mockups/*`. All data mocked and labelled “Example”.

| Step | Done when |
|---|---|
| ✅ Scaffold Next.js + Tailwind v4 + Vitest + Playwright, theme tokens, Geist | `pnpm build`, `pnpm test`, `pnpm lint` green; dark/light/system toggle with no flash |
| ✅ Particle DNA helix with spring physics (`features/helix`) | Unit tests: deterministic per seed, complementary base pairs, stays in bounds, spring settles without overshoot, cursor repulsion |
| 🧪 Minimal landing: hero with a particle DNA helix that the cursor or a finger brushes apart and that spells the typed username, one-line form (validates usernames, says live analysis is not open), three steps (read, ask, install), a real consented profile (@vigosan) with each rule labelled confirmed/observed, footer. Sign in hidden until it works | Playwright screenshots desktop + mobile × dark + light, compared against `01-landing.png` |
| 🧪 Analysis screen at `/analysis/preview-<username>`: pure job reducer + simulated timeline labelled “preview · simulated”, helix builds with completed stages, scenarios via `?scenario=` (not-found, empty, rate-limited, insufficient-evidence, network). Phase 2 swaps the simulator for polling `/api/analysis/[jobId]` | Every stage/error state renderable: invalid user, empty profile, rate limit, insufficient evidence, network failure |
| ✅ Profile page at `/@username` (prerendered from `profiles/<username>/`, Zod-validated DNA): archetype with reasons, skills with preview and download (zip or single SKILL.md via `/api/skills/[username]`), confirmed vs observed, limitations. First profile: @vigosan. Unknown usernames show a soft 404 with `noindex` (a real 404 needs a `proxy.ts` check) |
| ✅ Social cards: `opengraph-image` (1200×630) and `twitter-image` (1200×675) for every published profile, rendered with `next/og` from the same still helix frame, Geist fonts bundled in `src/assets/fonts` (OFL). Square card and README embed (`/api/card`) still to do |
| ✅ Helix drawn from the DNA's content instead of the username (technical strand), human strand faint until a human DNA exists | Unit tests: same content → same helix, different content → different helix, shared archetype/technologies → shared genes, `createdAt` ignored; profile and cards show it with a “technical strand · human strand pending” legend |
| Dashboard shell | Screenshots match mockups 03–06 in both themes |

## Terminal-first build (design approved 2026-11-26)

See [the design](./superpowers/specs/2026-11-26-dna-terminal-design.md). Each step gets its own plan in `docs/superpowers/plans/`.

| Step | Status |
|---|---|
| 0. Docs match the design | ✅ |
| 1. Profile repo format; web reads profiles from `<user>/dna`; migrate @vigosan | ✅ github.com/vigosan/dna is the first profile repo |
| 2. Engine: rule dedupe/prioritisation, contradictions → interview, DNA assembly, skill generation | 🧪 first slice: `pnpm dna:read` selects repos, detects technologies (all 10 of @vigosan's reviewed ones) and extracts confirmed rules from agent instructions with source checks (`--rules`, `--local`) |
| 3. Local `dna` (Ink): journey, local install, publish via `gh`; `dna install <user>` | 📋 |
| 4. Web: terminal.shop-style landing, search, recommendations | 📋 |
| 5. SSH door: key identity, device flow, cost controls, Fly.io | 📋 |

## After MVP (designed for, not built)
Scannable DNA code (parked 2026-11-25): the helix as a code that opens a profile. Requirement: any phone's native camera must read it, so it has to be a standard QR (styled with the helix's dots and letters), not a proprietary code that needs our own scanner.

Living Skills (incremental re-analysis, proposed updates) · comparisons · Claude Code plugin (`/dna`) for subscribers · Teams · GitLab.
