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

## Phase 2: real intelligence engine 📋
Hand-built proof of concept done for @vigosan (`profiles/vigosan/`). ✅ First slice: `pnpm dna:read <username>` selects public repos, detects technologies and finds agent instructions without an LLM; for @vigosan it recovers all 10 reviewed technologies (see INTELLIGENCE-ENGINE.md). ✅ A3: agent instructions (including chezmoi-managed global rules) are fetched, cleaned of generated blocks and secrets, and turned into confirmed rules by Claude with every rule checked against its source files (`dna:read --rules`, `--local` to use a Claude Code subscription). Next: deduplicate and prioritise rules, detect contradictions as interview questions, attribution, patterns (C), assembly. GitHub collection → developer-authored instructions → detectors → LLM interpretation → interview (4–6 questions, part of the MVP: the proof of concept showed code alone gets the DNA wrong) → DNA assembly → archetypes → skill matching/generation, with recorded fixtures, the golden set and the behavioural eval. **Done when** a real username produces a validated DNA and at least one spec-valid skill, with per-analysis cost measured.

## Phase 3: persistence and sharing 📋
Neon + Drizzle, Auth.js via GitHub App, claim/publish, card + badge endpoints, ZIP downloads, analytics events, privacy controls, data deletion.

## Phase 4: production readiness 📋
Security checklist (SECURITY.md), accessibility audit, performance, spend caps, error handling, deployment docs, Show HN.

## After MVP (designed for, not built)
Scannable DNA code (parked 2026-11-25): the helix as a code that opens a profile. Requirement: any phone's native camera must read it, so it has to be a standard QR (styled with the helix's dots and letters), not a proprietary code that needs our own scanner.

Living Skills (webhooks, incremental analysis, proposed updates) · explore + comparisons · private repo analysis (Pro) · Teams · Marketplace · CLI (`npx devdna …`, name availability to check) · GitLab.
