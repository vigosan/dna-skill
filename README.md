# DevDNA

**Every developer is a skill.** DevDNA analyses a developer's public GitHub work, builds an evidence-backed Developer DNA, and turns it into personalised, portable [Agent Skills](https://agentskills.io) for Claude Code, Codex and compatible agents.

dna.vicent.io · An indie project by vicent.io

## Status

**Phase 0: planning.** This repository currently contains documentation and design references only. No feature described below is implemented yet. See [docs/ROADMAP.md](docs/ROADMAP.md).

## Docs

| Doc | What it covers |
|---|---|
| [PRODUCT](docs/PRODUCT.md) | Vision, journey, archetypes, sharing, metrics |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Stack, routes, data model, anonymous vs claimed, fingerprint, theming |
| [DEVELOPER-DNA](docs/DEVELOPER-DNA.md) | Canonical Zod schema, confidence, attribution, projections, versioning |
| [INTELLIGENCE-ENGINE](docs/INTELLIGENCE-ENGINE.md) | Collection → detection → LLM interpretation → DNA → archetype → skills |
| [SKILL-REGISTRY](docs/SKILL-REGISTRY.md) | Agent Skills spec compliance, registry entries, generation quality guards |
| [SECURITY](docs/SECURITY.md) | Threat model, GitHub permissions, data handling, user controls |
| [ROADMAP](docs/ROADMAP.md) | Phases and acceptance criteria |
| [design/](docs/design) | Design system, tokens, light/dark themes, mockups |

## Planned stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Neon Postgres + Drizzle · Auth.js + GitHub App · Octokit · Inngest · Vercel AI SDK + AI Gateway · `next/og` · Vitest + Playwright · Vercel.

## Development

Not runnable yet. Phase 1 adds `pnpm dev`, `pnpm test`, `pnpm test:e2e`, `pnpm lint`. Copy `.env.example` to `.env.local` once those exist.
