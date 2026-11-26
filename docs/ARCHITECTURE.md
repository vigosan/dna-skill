# Architecture

> Status: terminal-first design approved 2026-11-26 ([spec](./superpowers/specs/2026-11-26-dna-terminal-design.md)). Implemented today: the web (landing, profiles, cards) and the first engine slice. It replaces the earlier database + sign-in + background-jobs plan.

## Shape

Three parts, no database and no web accounts:

```
npx <package>  (dna, on the user's machine)          ssh dna.vicent.io  (same app, on our server)
  user's ANTHROPIC_API_KEY, gh session                  our ANTHROPIC_API_KEY, key-matched identity
  public + private repos, local agent files             public repos only
  installs skills locally                               ends with an install command
            │                                                   │
            └──── engine: src/features/* (shared, framework-free) ─┘
                                   │
                        dna publish → github.com/<user>/dna   (public repo, topic dna-profile)
                                   │
                    web (Next.js on Vercel, dna.vicent.io) reads it: explain, search, recommend, profiles, cards
```

- **Terminal app:** one Ink (React for the terminal) app with two doors. Locally, `npx` runs it with the user's key, private repos and local install. Over SSH, the server runs the same app per connection with our key and public data only.
- **Profiles live in each user's `<user>/dna` repo.** The user owns it, edits it and versions it with commits. The web only reads it and caches it.
- **The web** explains dna, shows how to install and create a profile, and lets people search, get recommendations and view profiles with the animated helix and share cards.

## Stack

| Concern | Choice | Notes |
|---|---|---|
| Web | Next.js 16 (App Router, cacheComponents), React 19, TypeScript strict, Tailwind v4 | Follow bundled docs in `node_modules/next/dist/docs/` |
| Terminal app | Ink + `@inkjs/ui`, bundled with `tsup`; binary `dna`, npm package name to be chosen | Node.js ≥ 22 |
| SSH door | Node SSH server running the Ink app per session, on Fly.io (Vercel can't host SSH); SQLite on a volume for rate-limit counters and cache | |
| Validation | Zod | |
| GitHub | `fetch` to api.github.com / raw.githubusercontent.com; local door uses the user's `gh` token; web uses an optional read-only `GITHUB_TOKEN` | No Octokit, no GitHub App |
| AI | Vercel AI SDK + Anthropic provider (Claude API) | Roles in `lib/ai/models.ts`; `DNA_AI=local` runs through Claude Code with a personal subscription for our own testing only |
| Cards | `next/og` (Satori) | |
| Tests | Vitest, Playwright | |
| Hosting | Vercel (web), Fly.io (SSH), npm (CLI), GitHub (profiles) | |

## Project structure

```
src/
  app/                 web routes only: thin, call lib/ and features/
  components/          web UI (landing, dna helix, profile, theme)
  features/            framework-free domain: analysis engine, profiles (repo parsing), helix, archetypes, security, social-cards
  lib/                 I/O: github collection, profile sources (GitHub | directory), ai models
cli/                   terminal app (planned)
server/ssh/            SSH door (planned)
scripts/               dev commands (dna:read, dna:seal)
tests/                 e2e (Playwright), fixtures (recorded GitHub data, profile repos)
```

`features/*` never imports from `app/`, `components/`, `lib/` or `next/*`.

## Routes (web)

`/@username` can't be a folder (`@folder` is a parallel-route slot in Next.js), so it is a rewrite to `/u/[username]` in `next.config.ts`.

| Route | Purpose |
|---|---|
| `/` | What dna is, the commands (copy buttons, SSH host key), how to install and create a profile |
| `/@username` (`/u/[username]`) | Profile read from `<username>/dna`: “published by @username”, helix, archetype, skills, cards |
| `/api/skills/[username]` | ZIP of the profile's `dna-skills/`, or `?skill=name` for one SKILL.md |
| `/explore` | Search and recommendations (planned) |

## Profile repos

Layout, sync rules, the generated-content hash and hand-edit handling are defined in the spec. The web reads a repo through `lib/profiles` and validates it with `features/profiles`; invalid repos aren't shown, and the profile URL gives the reason.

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
