# GitHub-hosted profiles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Profiles stop living in this repo and are read from each user's public `<user>/dna` GitHub repo, starting with @vigosan, and the docs describe the terminal-first architecture.

**Architecture:** Pure parsing and validation of a profile repo lives in `src/features/profiles/` (framework-free, unit-tested). Where the files come from is a `ProfileSource` in `src/lib/profiles/`. There are two sources: GitHub in production, and a local directory for tests and E2E, selected by `DNA_PROFILES_DIR`. Routes keep calling `loadProfile` / `listProfiles` / `packageFiles` with unchanged signatures, now from `src/lib/profiles/load.ts`.

**Tech Stack:** Next.js 16 (cacheComponents, `"use cache"`), Zod 4, Vitest 5, Playwright, plain `fetch` to api.github.com and raw.githubusercontent.com, `node:crypto` sha256.

**Spec:** `docs/superpowers/specs/2026-11-26-dna-terminal-design.md`. This plan covers build-order steps 0 (docs) and 1 (profile repo format, web reads from GitHub, migrate @vigosan).

## Global Constraints

- `src/features/*` never imports from `next/*`, `app/`, `components/` or `lib/` (CLAUDE.md).
- Repository content is untrusted data: never execute it; validate everything with Zod before use.
- Profile repo layout: `developer-dna.json`, `dna-skills/manifest.json`, `dna-skills/<skill>/SKILL.md` (+ `references/`), `README.md`, `.dna/generated.json`; GitHub topic `dna-profile`; repo name exactly `dna`.
- The web never says “verified by dna”; every profile shows “published by @<user>”.
- An invalid profile repo is not shown; the profile URL gives a short reason.
- TDD, red first; `data-testid` selectors; no code comments; one functionality per commit, title only, no `feat:` prefixes; never `--no-verify`.
- Keep `docs/ROADMAP.md` status markers accurate whenever a feature changes status.

## Review Focus

1. **Identity mismatch:** repo `alice/dna` whose `developer-dna.json` says `githubUsername: "bob"` must be rejected, or anyone could publish a profile for someone else. Test in Task 2.
2. **Username case:** `/@VigoSan` must show the same profile as `/@vigosan`, because GitHub usernames are case-insensitive. Test in Task 3 (source lowercases) and Task 4 (E2E).
3. **Hostile manifest:** a skill name like `../../etc` or `Foo Bar` in `manifest.json` must invalidate the profile, never read outside `dna-skills/`. Test in Task 2.
4. **GitHub unavailable or rate-limited** (403/429/5xx) must render the soft not-found profile, not crash the route or the build. Test in Task 3.
5. **Oversized repos** (hundreds of files, multi-MB skills) must be capped, not fetched wholesale. Test in Task 3.

---

### Task 1: Docs match the approved terminal-first design

**Files:**
- Modify: `CLAUDE.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, `docs/SECURITY.md`, `docs/PRODUCT.md`, `.env.example`

**Interfaces:** none (docs only).

- [ ] **Step 1: Rewrite the stale parts** so they agree with the spec's “Docs this supersedes” section:
  - `CLAUDE.md`: stack line drops Neon, Drizzle, Auth.js, GitHub App, Inngest and Octokit, and adds Ink for the CLI. “Current state” says Phase 1 is done and the engine is in progress. The `/@username` rule now says profiles are read from `<user>/dna`.
  - `docs/ARCHITECTURE.md`: replace the DB/jobs/auth shape with three parts: two terminal doors (local `npx`, SSH on Fly.io), GitHub-hosted profiles, and a web for discovery. Link the spec.
  - `docs/ROADMAP.md`: Phases 2–4 become the spec's build order steps 1–5.
  - `docs/SECURITY.md`: add the SSH device-flow `public_repo` token (session-only, never stored), the private → public review before publish, install-time checks for `dna install`, and identity matching on profile repos.
  - `docs/PRODUCT.md`: core journey is terminal-first.
  - `.env.example`: drop `AUTH_*`, `GITHUB_APP_*` and `DATABASE_URL`; add `GITHUB_TOKEN=` (optional, raises GitHub rate limits for the web) and `DNA_PROFILES_DIR=` (tests only).
- [ ] **Step 2: Check consistency:** `grep -rn -i "neon\|drizzle\|auth.js\|inngest\|octokit" CLAUDE.md docs/*.md README.md` shows only mentions explicitly marked as superseded or historical.
- [ ] **Step 3: Commit** `git commit -m "Update docs to the terminal-first design with GitHub-hosted profiles"`

---

### Task 2: Parse and validate a profile repo

**Files:**
- Create: `src/features/profiles/schema.ts` (move `PublishedDna`, `Manifest`, `Skill`, `Profile` here from `load.ts`)
- Create: `src/features/profiles/repo.ts`
- Create: `src/features/profiles/generated.ts`
- Test: `src/features/profiles/repo.test.ts`, `src/features/profiles/generated.test.ts`

**Interfaces:**
- Produces:
  - `type RepoFiles = Map<string, string>`: repo-relative path → UTF-8 text.
  - `parseProfileRepo(owner: string, files: RepoFiles): { ok: true; profile: Profile; edited: boolean } | { ok: false; reason: string }`
  - `skillPackage(files: RepoFiles): { path: string; content: string }[]`: every `dna-skills/**` file, sorted by path.
  - `generatedRecord(files: RepoFiles): { version: 1; files: Record<string, string> }`: sha256 hex of every file except `.dna/generated.json` and `README.md`.
  - `isEdited(files: RepoFiles): boolean`: true when `.dna/generated.json` is missing, unparseable, or differs from `generatedRecord(files)`.
  - `PROFILE_REPO = "dna"`, `PROFILE_TOPIC = "dna-profile"`, `GENERATED_PATH = ".dna/generated.json"`.

- [ ] **Step 1: Write failing tests in `repo.test.ts`.** Build `RepoFiles` from `profiles/vigosan/` read with `node:fs`:
  - `"accepts @vigosan's published repo with every manifest skill"`: `ok` is true, and the skill names equal the manifest names.
  - `"rejects a repo whose DNA names someone else, so nobody can publish a profile for another account"`: `parseProfileRepo("alice", files)` returns `{ ok: false, reason: "identity mismatch" }`.
  - `"matches the owner case-insensitively"`: `parseProfileRepo("VigoSan", files).ok === true`.
  - `it.each(["../../etc", "Foo Bar", ""])("rejects manifest skill name %j")`: returns `ok: false` with a reason containing `"skill name"`.
  - `"rejects a manifest skill whose SKILL.md is missing"`: reason contains `"missing"`.
  - `"rejects invalid DNA JSON with a short reason instead of throwing"`: `developer-dna.json` set to `"{"`; reason starts with `"developer-dna.json"`.
  - `"packages only dna-skills files, sorted"`: `skillPackage(files)` paths all start with `dna-skills/`, and the result includes `dna-skills/vigosan-methodology/references/evidence.md`.
- [ ] **Step 2: Write failing tests in `generated.test.ts`:**
  - `"a freshly sealed repo is not edited"`: add `GENERATED_PATH` = `JSON.stringify(generatedRecord(files))`; `isEdited` is false.
  - `"changing any skill file marks it edited"`.
  - `"editing README.md does not mark it edited, because the README is for people"`.
  - `"a repo without a record counts as edited"`.
- [ ] **Step 3: Run `pnpm vitest run src/features/profiles`.** Expected: FAIL (modules missing).
- [ ] **Step 4: Implement `schema.ts`, `repo.ts` and `generated.ts`.**
  - Skill names must match `/^[a-z0-9-]{1,64}$/` (Agent Skills spec).
  - Each skill's `description` comes from the frontmatter, as `load.ts` reads it today.
  - Update `src/features/profiles/load.ts` imports to use `schema.ts`. `load.ts` itself is removed in Task 4.
- [ ] **Step 5: Run `pnpm vitest run src/features/profiles && pnpm typecheck`.** Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "Parse and validate profile repos, rejecting identity mismatches and unsafe skill names"`

---

### Task 3: Profile sources: GitHub and a local directory

**Files:**
- Create: `src/lib/profiles/source.ts`, `src/lib/profiles/github-source.ts`, `src/lib/profiles/directory-source.ts`
- Test: `src/lib/profiles/github-source.test.ts`, `src/lib/profiles/directory-source.test.ts`
- Move: `profiles/vigosan/` → `tests/fixtures/profiles/vigosan/` (git mv). Then add `.dna/generated.json` to that fixture, using `generatedRecord`, so the fixture is a sealed repo.

**Interfaces:**
- Consumes: `RepoFiles`, `PROFILE_REPO`, `PROFILE_TOPIC` (Task 2).
- Produces:
  - `interface ProfileSource { list(): Promise<string[]>; files(username: string): Promise<RepoFiles | null> }`. `list` returns lowercase usernames; `files` returns `null` for missing, unreachable or invalid-username input.
  - `githubSource({ token?: string, fetch?: typeof fetch }): ProfileSource`
  - `directorySource(root: string): ProfileSource`
  - `profileSource(): ProfileSource`: `directorySource(process.env.DNA_PROFILES_DIR)` when that variable is set, else `githubSource({ token: process.env.GITHUB_TOKEN })`.

- [ ] **Step 1: Write failing tests for `githubSource` with an injected fake `fetch`** (no network):
  - `"lists owners of repos named dna with the dna-profile topic, lowercased, skipping forks and other repo names"`: the fake search response holds `VigoSan/dna`, `x/dna-tools`, and a fork `y/dna`; the result is `["vigosan"]`.
  - `"fetches the allowlisted files of a profile repo at its default branch"`: the fake tree lists `developer-dna.json`, `dna-skills/...`, `src/evil.sh`, `.dna/generated.json`; `src/evil.sh` is never requested.
  - `"caps a repo at 100 files and 256 KB per file"`: a tree of 150 skill files gives at most 100 entries, and an oversized file is skipped.
  - `it.each([403, 429, 500])("returns null when GitHub answers %i")`.
  - `"rejects invalid usernames before any request"`: `files("../x")` is `null`, and fetch is not called.
  - `"sends the token when one is configured"`: the `authorization` header is `Bearer t`.
- [ ] **Step 2: Write failing tests for `directorySource`:** `list()` returns `["vigosan"]` for `tests/fixtures/profiles`; `files("vigosan")` contains `developer-dna.json`; `files("../etc")` is `null`.
- [ ] **Step 3: Run `pnpm vitest run src/lib/profiles`.** Expected: FAIL.
- [ ] **Step 4: Implement the sources.**
  - Search: `GET https://api.github.com/search/repositories?q=topic:dna-profile+in:name+dna&per_page=100`.
  - Tree: `GET /repos/{owner}/dna/git/trees/HEAD?recursive=1`.
  - Contents: `https://raw.githubusercontent.com/{owner}/dna/HEAD/{path}`.
  - Allowlist: `developer-dna.json`, `README.md`, `.dna/generated.json`, `dna-skills/**`.
  - Validate usernames with `parseGithubUsername`.
- [ ] **Step 5: Run `pnpm vitest run src/lib/profiles`.** Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "Read profile repos from GitHub or a local directory"`

---

### Task 4: Routes read profiles through the source

**Files:**
- Create: `src/lib/profiles/load.ts`, which replaces `src/features/profiles/load.ts`
- Delete: `src/features/profiles/load.ts`. Move its tests to `src/lib/profiles/load.test.ts`, run them against `DNA_PROFILES_DIR=tests/fixtures/profiles`, and update their expectations to the fixture location.
- Modify:
  - `src/app/u/[username]/page.tsx`, `opengraph-image.tsx`, `twitter-image.tsx`;
  - `src/app/api/skills/[username]/route.ts`, `src/app/analysis/[jobId]/page.tsx`;
  - `src/components/profile/profile-view.tsx` and its test, `src/features/archetypes/catalog.test.ts`;
  - `scripts/read-dna.mts`, `next.config.ts`, `playwright.config.ts`, `vitest.config.mts`.
- Test: `tests/e2e/profile.spec.ts`

**Interfaces:**
- Consumes: `profileSource()` (Task 3); `parseProfileRepo`, `skillPackage` (Task 2).
- Produces (same names as today, so callers barely change):
  - `readProfile(username): Promise<{ status: "ok"; profile: Profile & { edited: boolean } } | { status: "missing" } | { status: "invalid"; reason: string }>`
  - `loadProfile(username): Promise<(Profile & { edited: boolean }) | null>` (thin wrapper: `ok` → profile, else `null`)
  - `listProfiles(): Promise<string[]>`
  - `packageFiles(username): Promise<{ path: string; content: Uint8Array }[] | null>`

- [ ] **Step 1: Add failing E2E tests to `tests/e2e/profile.spec.ts`:**
  - `"shows who published the profile, never a dna verification"`: `getByTestId("publisher")` has text `"published by @vigosan"`, and the page has no text matching `/verified by dna/i`.
  - `"serves the same profile for any username casing"`: `/@VigoSan` shows the h1 `"Vicent Gozalbes"`.
  - `"says when a profile was edited since dna generated it"`: point a second fixture at an edited copy, `tests/fixtures/profiles/edited-demo/` (identity `edited-demo`, one skill file changed after sealing); `getByTestId("edited-note")` is visible.
  - `"explains why an invalid profile repo isn't shown"`: fixture `tests/fixtures/profiles/broken-demo/` has a DNA whose identity says `vigosan`; `/@broken-demo` shows `getByTestId("invalid-profile")` containing `"identity mismatch"`, with the `noindex` robots meta.
- [ ] **Step 2: Wire `DNA_PROFILES_DIR=tests/fixtures/profiles`** into the `webServer.env` of `playwright.config.ts` and the `test.env` of `vitest.config.mts`. Run `pnpm test:e2e tests/e2e/profile.spec.ts`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement `src/lib/profiles/load.ts` and point every consumer at it.**
  - Normalise usernames to lowercase in `loadProfile`.
  - `getProfile` keeps `"use cache"`, with `cacheLife("hours")` instead of `"max"`, so new commits show up within hours.
  - `generateStaticParams` keeps returning `listProfiles()`. If the list is empty or GitHub is unreachable at build time, return `[{ username: "vigosan" }]` as a fallback; cacheComponents needs at least one param. Verify against `node_modules/next/dist/docs/`.
  - The profile page uses `readProfile`. `invalid` renders a small not-shown page with `data-testid="invalid-profile"` and the reason; `missing` keeps today's soft not-found.
  - In `ProfileView`, render `data-testid="publisher"` with “published by @user” under the handle, and `data-testid="edited-note"` with “edited since dna generated it” when `edited`.
  - Remove the `./profiles/**/*` entries from `outputFileTracingIncludes`; keep fonts.
- [ ] **Step 4: Run `pnpm typecheck && pnpm lint && pnpm test && pnpm test:e2e`.** Expected: all PASS.
- [ ] **Step 5: Commit** `git commit -m "Serve profiles from their GitHub repos, showing who published them"`

---

### Task 5: Publish @vigosan's profile repo

Outward-facing: creating a public repo on the user's GitHub. **Ask the user for confirmation before Step 2.**

**Files:**
- Create: `scripts/seal-profile.mts` (`pnpm dna:seal <dir>`: writes `<dir>/.dna/generated.json` using `generatedRecord`)
- Modify: `package.json` (script), `docs/ROADMAP.md`

**Interfaces:**
- Consumes: `generatedRecord`, `GENERATED_PATH` (Task 2).

- [ ] **Step 1: Build the repo contents in a scratch directory.**
  - Copy `tests/fixtures/profiles/vigosan/` and add a short `README.md`: name, archetypes, “Install: `npx <package> install vigosan`”, and a link to `https://dna.vicent.io/@vigosan`.
  - Run `pnpm dna:seal <scratch>`.
  - Run `pnpm vitest run src/features/profiles` with the scratch directory parsed by `parseProfileRepo("vigosan", …)`. Expected: `ok: true, edited: false`.
- [ ] **Step 2 (after user confirmation): publish.**
  - `gh repo create vigosan/dna --public --description "Vicent Gozalbes's Developer DNA"`
  - Push the scratch contents.
  - `gh repo edit vigosan/dna --add-topic dna-profile`
- [ ] **Step 3: Verify live.** Without `DNA_PROFILES_DIR`, run `pnpm exec tsx -e` with `githubSource().files("vigosan")` and pass the result through `parseProfileRepo`. Expected: `ok: true, edited: false`.
- [ ] **Step 4: Set `GITHUB_TOKEN` on Vercel (optional, user's call)** and redeploy. Check that `https://dna.vicent.io/@vigosan` renders, shows “published by @vigosan”, and that `/api/skills/vigosan` returns a ZIP starting with `PK`.
- [ ] **Step 5: Mark build step 1 ✅ in `docs/ROADMAP.md`. Commit** `git commit -m "Publish @vigosan's profile to vigosan/dna and seal it"`
