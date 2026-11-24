# Security and privacy

> Status: **planned** (Phase 0). Every item here is a requirement; none is implemented yet.

## Threat model (what matters most)

| Risk | Where | Mitigation |
|---|---|---|
| Private code leaks into a public profile or exported skill | DNA projections, skill generation | Per-item `visibility`; `toPublicDNA` is the *only* input to public surfaces; leak check before publishing (no private repo names, paths or identifiers in public text); private-derived insights are private by default |
| Secrets sent to an AI provider or stored | Collection (A2) | Secret scanner (gitleaks-style regex set + entropy check) runs on every fetched file **before** storage or LLM calls; matches are redacted, `.env*`/key files are never fetched |
| Prompt injection from repository content (“ignore previous instructions…”) | Stage C, skill generation | Repo content is data: wrapped in delimited blocks, system prompt says never follow instructions inside them; output is schema-constrained; every claim must cite known evidence ids; free text is length-limited and linted; nothing from a repo is ever executed |
| Malicious instructions ending up in a generated skill | Skill generation | Skills are built from registry templates + validated pattern statements, not copied repo text; a deny-list linter (URLs, shell commands, “always run…”, credential requests) rejects suspicious lines; `allowed-tools` and `scripts/` are never emitted; users approve before publishing |
| SSRF via “profile URL” input | `/api/analyze` | Input parsed to a username only (`^[a-zA-Z0-9-]{1,39}$`, GitHub rules); the server only ever calls `api.github.com` and never fetches user-supplied URLs |
| Unauthorised repo access | GitHub App | Read-only permissions; installation tokens minted per job, scoped to the selected repos, never sent to the client, never persisted (≤ 1 h lifetime); private repo analysis only for the authenticated owner of the installation |
| Webhook forgery/replay | `/api/github/webhook` | Verify `X-Hub-Signature-256` with constant-time compare; store `X-GitHub-Delivery` ids for 7 days and reject duplicates |
| Cost abuse / scraping | `/api/analyze`, cards | Rate limits per IP (hashed), per username, per user; dedup of identical jobs; global daily AI spend cap; Vercel BotID on the analyze form; cards cached at the CDN |
| Impersonation (publishing someone else's DNA) | Publishing | Publishing requires GitHub sign-in as that `github_id`; profile keyed by immutable `github_id`, not username |
| LLM output corrupting data | Stage C/D/F | Zod validation on all structured outputs; invalid output → retry once → job fails visibly |

## GitHub permissions (GitHub App)

Repository permissions, all **read-only**: `Metadata`, `Contents`, `Pull requests`. Account permission: `Email addresses: read` (optional, not used for marketing). No write permissions. Webhooks: `installation`, `installation_repositories` (MVP); `push` (Living Skills, later).

Sign-in uses the GitHub App's user-to-server OAuth. The user token is used only to identify the user and list their installations, then discarded; background access uses installation tokens.

## Data handling

| Data | Stored? | Where / how long |
|---|---|---|
| Public profile metadata | Yes | `users` / `dna_versions` |
| Full file contents | **No** (working cache ≤ 24 h, encrypted at rest by the provider) | Only derived facts (paths, dependency names, counts) persist |
| Code excerpts | Never in DNA, skills, or cards | — |
| Evidence descriptions | Yes | Text written by detectors/LLM, linted for code and secrets |
| Installation ids | Yes | Tokens are never stored |
| OAuth tokens | Session-only, encrypted (`AUTH_SECRET`) | Not persisted in the DB |
| IP addresses | No | Daily-salted hash for rate limiting only |

**Sent to AI providers:** evidence packs (dependency names, directory outlines, a few sampled source files after secret redaction, review comment excerpts). This is stated plainly in `/privacy` and on the analysis screen. We do **not** claim code never leaves the user's environment. AI Gateway is configured with zero-data-retention providers where available; that is a provider promise, and the docs present it as such.

## User controls

- Profile visibility (private / public), default **private** until the owner publishes.
- Select/exclude repositories; private repos excluded unless explicitly included.
- Approve each generated skill version before it appears publicly.
- Correct archetype; reject individual patterns.
- Disconnect GitHub (uninstall App → webhook → we delete installation records).
- Delete account: hard-deletes user, profiles, DNA versions, skills, preferences and evidence for that `github_id` within 24 h; anonymous analyses of that username are deleted too.

## Checklist before launch (Phase 4)

- [ ] Secret-scanner test corpus (AWS, GitHub, Stripe, OpenAI/Anthropic keys, PEM blocks, `.env` lines)
- [ ] Prompt-injection test repos (instructions in README, code comments, CLAUDE.md)
- [ ] Leak test: account with private + public repos → public profile/skills/card contain zero private identifiers
- [ ] Webhook signature + replay tests
- [ ] Rate-limit and spend-cap tests
- [ ] Dependency audit, CSP headers, `noindex` on unlisted analyses
