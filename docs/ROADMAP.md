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
| ✅ Landing as a pre-launch teaser: “coming soon”, headline, a “Follow on GitHub” button (no data collected), the `npx dna-skill` command as a plain “arriving in your terminal” line, and a large landscape particle helix: the cursor brushes it, a fast swipe breaks it and it zips back from one end. Steps and the example profile return when `dna-skill` ships | Playwright: coming-soon label, GitHub link, no copy buttons while nothing works, helix size and aspect, no sideways scroll, screenshots desktop + mobile × dark + light |
| Removed 2026-11-26: the simulated analysis screen and the username form; analysis now happens in the terminal (see the design) | — |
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
| 2. Engine: rule dedupe/prioritisation, contradictions → interview, DNA assembly, skill generation | 🧪 first slice: `pnpm dna:read` selects repos, detects technologies (all 10 of @vigosan's reviewed ones) and extracts confirmed rules from agent instructions with source checks (`--rules`, `--local`), then turns contradicting rules into up to 6 interview questions (5 on @vigosan's files, including Conventional Commits vs no prefixes). asks them in the terminal and saves the answers as confirmed preferences in `~/.dna/<user>/`. Assembles a schema-valid DNA with a rule-based archetype (3 archetypes so far) into `~/.dna/<user>/developer-dna.json`. Generates the `<user>-methodology` skill (imperative-only, spec-validated) into `~/.dna/<user>/dna-skills/`. Reusing previous answers, more archetypes, specialised registry skills and filtering one-project rules better to do |
| 3. Local `dna` (Ink): journey, local install, publish via `gh`; `dna install <user>` | 📋 |
| 4. Web: terminal.shop-style landing, search, recommendations | 🧪 pre-launch teaser landing done; search and recommendations to do |
| 5. ~~SSH door~~ | Dropped 2026-11-26: dna runs only on the user's machine |
| Privacy: open source (MIT, github.com/vigosan/dna-skill), network allowlist, audit log, preview before sending, `/privacy` page | ✅ |

## After MVP (designed for, not built)
Scannable DNA code (parked 2026-11-25): the helix as a code that opens a profile. Requirement: any phone's native camera must read it, so it has to be a standard QR (styled with the helix's dots and letters), not a proprietary code that needs our own scanner.

Living Skills (incremental re-analysis, proposed updates) · comparisons · Claude Code plugin (`/dna`) for subscribers · Teams · GitLab.
