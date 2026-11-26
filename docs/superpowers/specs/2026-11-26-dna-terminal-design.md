# dna in the terminal: design

Date: 2026-11-26 · Status: approved

> **Update 2026-11-26: the SSH door is dropped.** dna runs only on the user's machine (`npx`), with their key; we run no server, pay for no AI calls and hold no tokens. Everything below about `ssh dna.vicent.io`, key identity, the device flow, cost caps and Fly.io no longer applies.

## Intent

Developers live in the terminal, so dna should too. Creating a Developer DNA, answering the interview, publishing it and installing someone else's skills all happen from a terminal app. The web becomes the place to discover people and to explain dna. A second reason: the terminal lets most of the AI cost sit with the user instead of with us.

The model is terminal.shop: a minimal website whose hero is a command, and a product that lives behind `ssh`.

## What exists today

- Engine slice in `src/features/analysis`: repo selection, technology detection, agent-instruction discovery and cleaning (secrets, generated blocks), Claude rule extraction with source checks. Run with `pnpm dna:read`.
- Web on Vercel at dna.vicent.io: landing with the particle helix, a simulated analysis preview at `/analysis/preview-<user>`, profile pages at `/@user` read from `profiles/<user>/` in this repo, OG/X cards.
- Not built yet: rule deduplication/prioritisation, contradiction detection, interview, DNA assembly, skill generation (stage F), any publishing.

## Goals

1. **`npx <package>` (binary `dna`) on the user's machine** does the whole journey: read GitHub (public, plus private when `gh` is signed in) and local agent files (`~/.claude/CLAUDE.md`, project CLAUDE.md/AGENTS.md), interview, generate the DNA and skills, install the skills into the user's agent, publish.
2. **`ssh dna.vicent.io`** runs the same terminal app on our server and also does everything: discover, create (public GitHub only), interview, publish. It ends with a copyable `npx <package> install <user>` because it cannot install on the user's machine.
3. **`dna install <user>`** fetches `github.com/<user>/dna` and installs those skills locally.
4. **Profiles live in the user's own GitHub**, in a repo `<user>/dna`. The user owns it, can edit it and commit to it; its history is the DNA's history. We only read it.
5. **The web (dna.vicent.io)**:
   - explains what dna is, how to install it, and how to create your profile, step by step;
   - shows the commands terminal.shop-style, with copy buttons and the SSH host key fingerprint;
   - search people, recommendations (“Want @x on your team?”), profile pages with the animated helix and share cards.
   - No database, no sign-in: it syncs from public `<user>/dna` repos.

## Non-goals

- Profiles of people who didn't publish them themselves (no famous people unless they sign up).
- Web accounts or sign-in; a database for profiles.
- Using anyone's Claude subscription in the shipped product (see Constraints).
- Teams, payments, comparisons beyond the recommendation line.

## Anti-goals (failure even if it works)

- Showing a claim as verified by dna when the user typed it by hand.
- Unbounded AI spend through the SSH door.
- The SSH door reading anything private, or impersonating another GitHub user.

## Constraints

- **Anthropic policy:** “Unless previously approved, Anthropic does not allow third party developers to offer claude.ai login or rate limits for their products, including agents built on the Claude Agent SDK.” The shipped CLI uses an API key. Our own local testing through Claude Code (`DNA_AI=local`) stays a dev-only path and is not bundled.
- **Vercel can't host SSH.** The SSH server runs elsewhere (Fly.io suggested; a small VPS also works).
- **npm name `dna` is almost certainly taken.** The binary is `dna`; the package name is still to be picked (e.g. `@vigosan/dna`, `dna-cli`).
- Node.js ≥ 22 (AI SDK 7 requires it).
- Existing honesty, security and consent rules in `CLAUDE.md` and `docs/SECURITY.md` apply unchanged.

## Approaches

1. **One terminal app, two doors (chosen).** One Ink (React for terminals) app and the existing TypeScript engine. `npx` runs it locally with the user's key, the user's private repos and local install. The SSH server runs the same app per connection with our key and public data only. One codebase, one test suite.
2. **SSH rewritten in Go with Charm (Wish/Bubble Tea).** The best SSH TUI tooling, but it means rewriting the tested engine and maintaining two languages. Rejected.
3. **SSH only.** Simpler, but it loses zero cost, private repos and automatic install. Rejected.

## Design decisions

### The profile repo `<user>/dna`

```
developer-dna.json        Zod-validated DNA (same schema as profiles/vigosan)
dna-skills/
  manifest.json
  <user>-<skill>/SKILL.md (+ references/)
README.md                 human-readable summary, generated, editable
```

- GitHub topic `dna-profile` on the repo; the web discovers profiles by that topic and the repo name `dna`.
- **Sync:** the web reads the repo on request and caches it, revalidating on a timer or when the HEAD SHA changes. An invalid DNA is not shown, with a short reason on the profile URL.
- **Hand edits:** when the files differ from what `dna` last wrote, the profile shows “published by @user” and stops calling observed counts verified. `dna` records a hash of what it generated in the repo. A matching hash means generated by dna; anything else means edited.
- `profiles/vigosan/` moves to `vigosan/dna`. That is the first published repo and the migration test.

### Identity and publishing

- **Local:** publishing uses the user's `gh` session (create repo, set topic, commit, push).
- **SSH identity:** connect as `ssh <user>@dna.vicent.io`. The server checks the offered public key against `https://github.com/<user>.keys`. A match means you are that user, with no password and no account. No match means you can browse but not create or publish as that user.
- **SSH publishing:** GitHub OAuth device flow. The TUI shows a code, the user approves it in the browser, and we get a token with `public_repo`. The token is used only within the session and never stored.

### AI

- **Local:** the user's `ANTHROPIC_API_KEY`. Without a key, the app still shows the deterministic part (technologies, agent files found) and says rules and interview need a key.
- **SSH:** our `ANTHROPIC_API_KEY`, through `lib/ai/models.ts` (Claude Sonnet 5.5 for synthesis, Haiku 5.5 for extraction).
- **SSH cost controls** (values are starting points):
  - per GitHub user: 3 analyses a day;
  - global daily spend cap: `AI_DAILY_SPEND_LIMIT_USD`. When hit, the app says so plainly and offers the local `npx` path;
  - results cached by `repo@HEAD`.
- **Persistence:** counters and cache need a small store on the SSH server. A SQLite file on a persistent volume is enough.

### The journey (both doors)

1. Who are you: local reads `gh`; SSH matches the key.
2. Reading: real progress per stage. Technologies and agent files appear as found.
3. Interview: 4–6 questions built from contradictions and gaps. Example: `git-commits.md` asks for Conventional Commits with a JIRA scope while the global CLAUDE.md forbids prefixes. Answers become confirmed preferences.
4. Result: archetype with reasons, rules grouped and prioritised, the animated ASCII helix.
5. Skills: preview, then install (local) or the install command (SSH).
6. Publish to `<user>/dna`, with explicit confirmation. On the local door this is optional; the full DNA and skills stay in `~/.dna/` and are installed locally either way. **On the SSH door publishing is required to keep anything** (decided 2026-11-26): the server stores nothing, so declining ends the session with a pointer to `npx <package>` for a private, local-only DNA.

### Discovery in the terminal and on the web

- Search by stack, archetype or how people work. The data is built from the synced profile repos; on the web a static index rebuilt periodically is enough.
- **Recommendations v1:** deterministic, with no AI. Suggest people whose archetype or stack complements yours. Shown as “Want @x on your team?” with the reason, e.g. “covers testing where you're light”.

### Web changes

- **Landing:** terminal.shop-style. A short explanation, the commands with copy buttons and the SSH fingerprint, the animated helix, and three steps (install, run, publish).
- **Removals:** the GitHub username form and the simulated `/analysis` preview go, because the web no longer analyses. *(My call: the web has no analysis path any more; keeping the simulation would advertise a flow that doesn't exist.)*
- **Profile and cards:** they stay. Their data source moves from `profiles/` to GitHub.

### What gets published (my call)

- The repo gets the public projection only (`toPublicDNA`), never the full DNA. The full DNA stays on the user's machine in `~/.dna/` (local door) or only in the session (SSH door).
- Anything derived from private repos or from local files outside a public repo (e.g. `~/.claude/CLAUDE.md`) is `private` by default. Before publishing, the TUI lists those items and the user picks which to include; included items become `public`. A leak check runs on the final files (no private repo names, paths or identifiers).
- The repo itself must be public to appear on the web; a private repo is simply not synced.

### Verification wording (my call)

A local run can't be attested: anything in the user's repo can be edited and re-hashed. So the web never says “verified by dna”. Every profile reads “published by @user”, and provenance labels (“observed in N repos”, “confirmed”) are presented as the publisher's claims. The generated-content hash only powers an informational “edited since generated” note. Server-signed profiles from the SSH door are possible later and out of scope.

### Installing someone else's skills (my call)

`dna install <user>` treats the repo as untrusted:
- pins to the current commit SHA;
- validates each skill against the Agent Skills spec;
- refuses `scripts/`, executables and `allowed-tools`;
- runs the secret scan and the deny-list linter from SECURITY.md;
- shows each skill's preview and the “edited since generated” note, then asks for confirmation.

Target: Claude Code, personal scope (`~/.claude/skills/`). Other agents later.

### Re-running (my call)

`dna` reads the existing `<user>/dna` (and `~/.dna/`) before analysing:
- previous interview answers are reused and only new questions are asked;
- the TUI shows a diff of what would change;
- nothing hand-edited is overwritten without an explicit per-item choice.

### Docs this supersedes (my call)

This design replaces the database, Auth.js, GitHub App and Inngest parts of ARCHITECTURE.md, ROADMAP.md Phase 3 and CLAUDE.md's stack line. Step 0 of the build updates those docs and SECURITY.md:
- the device-flow `public_repo` token on the SSH door;
- install-time checks;
- the private → public review step.

## Build order (proposal)

1. Profile repo format + web reading from GitHub; migrate @vigosan.
2. Engine gaps: rule dedupe/prioritisation, contradictions → interview questions, DNA assembly, skill generation.
3. Local `dna` (Ink): journey, local install, publish via `gh`; `dna install <user>`.
4. Web: new landing, search, recommendations.
5. SSH server: key identity, device flow, cost controls, Fly.io deploy, host key on the landing.

## Left to the builder

TUI layout and components, ASCII helix rendering, package bundling (`tsup` suggested), exact cache and rate-limit values, hosting provider details, search index format, and the README template for `<user>/dna`.
