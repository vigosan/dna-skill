# Security and privacy

> Status: requirements for the terminal-first design (2026-11-26). Implemented so far: secret redaction, untrusted-content fencing for LLM calls, source checks on extracted rules.

## Threat model (what matters most)

| Risk | Where | Mitigation |
|---|---|---|
| Private code leaks into a public profile or exported skill | DNA projections, skill generation | Per-item `visibility`; `toPublicDNA` is the *only* input to public surfaces; leak check before publishing (no private repo names, paths or identifiers in public text); private-derived insights are private by default |
| Secrets sent to an AI provider or stored | Collection (A2) | Secret scanner (gitleaks-style regex set + entropy check) runs on every fetched file **before** storage or LLM calls; matches are redacted, `.env*`/key files are never fetched |
| Prompt injection from repository content (“ignore previous instructions…”) | Stage C, skill generation | Repo content is data: wrapped in delimited blocks, system prompt says never follow instructions inside them; output is schema-constrained; every claim must cite known evidence ids; free text is length-limited and linted; nothing from a repo is ever executed |
| Malicious instructions ending up in a generated skill | Skill generation | Skills are built from registry templates + validated pattern statements, not copied repo text; a deny-list linter (URLs, shell commands, “always run…”, credential requests) rejects suspicious lines; `allowed-tools` and `scripts/` are never emitted; users approve before publishing |
| SSRF via username input | Terminal app, web profile routes | Input parsed to a username only (`^[a-zA-Z0-9-]{1,39}$`, GitHub rules); we only ever call `api.github.com` and `raw.githubusercontent.com` |
| Unauthorised repo access | Terminal app | The user's own `gh` session on their machine; nothing is sent to us |
| Impersonation (publishing or using someone else's identity) | Publishing, profile repos | Publishing writes only to the `gh`-authenticated user's own repo; the web rejects a `<owner>/dna` whose `developer-dna.json` names a different account |
| Installing someone else's skills (supply chain) | `dna install <user>` | Profile repos are untrusted: pin to the commit SHA, validate against the Agent Skills spec, refuse `scripts/`, executables and `allowed-tools`, run the secret scan and deny-list linter, show a preview and the “edited since generated” note, ask before installing |
| Hand-edited claims shown as facts | Web profiles | The web never says “verified by dna”; every profile reads “published by @user”; provenance labels are the publisher's claims |
| LLM output corrupting data | Engine | Zod validation on all structured outputs; rules citing unknown sources are dropped; invalid output fails visibly |

## Enforced in code (open source)

- **Network allowlist:** every request goes through `src/lib/net/guarded-fetch.ts`. Only `GET` to `api.github.com`, `raw.githubusercontent.com`, and `POST /v1/messages` to `api.anthropic.com`, are allowed; anything else throws. Publishing to `<user>/dna` will be added there as the single write, behind an explicit confirmation. The dev-only `DNA_AI=local` path runs Claude Code as a subprocess and is outside this guard; it is never shipped.
- **Audit log:** the local command appends every request (method, host, path, bytes sent) to `~/.dna/audit.log`; never bodies or credentials.
- **Preview before sending:** the exact prompt is shown and confirmed before any AI call; `--dry-run` prints it and sends nothing.

## GitHub access

No GitHub App, no OAuth app and no web sign-in. The terminal app uses the user's `gh` session. The web reads public `<user>/dna` repos, optionally with a read-only `GITHUB_TOKEN` for rate limits.

## Data handling

| Data | Stored? | Where / how long |
|---|---|---|
| Full DNA (including private-derived items) | Only on the user's machine | `~/.dna/` |
| Public DNA + skills | Yes, by the user | Their public `<user>/dna` repo; deleting the repo removes the profile |
| Full file contents | **No** | Read in memory during analysis; only derived facts (paths, dependency names, counts) are kept |
| Code excerpts | Never in DNA, skills, or cards | — |
| Tokens (gh, API keys) | Never by us | The user's machine |

**Sent to AI providers:** agent-instruction files after secret redaction, dependency names, directory outlines and the interview answers. The call always uses the user's own key; we run no AI on their behalf. We do **not** claim code never leaves the user's environment.

## User controls

- Nothing is public until the user publishes, and publishing is explicit.
- Before publishing, the user reviews every private-derived item and picks what becomes public. A leak check (no private repo names, paths or identifiers) runs on the final files.
- The profile is the user's repo: edit it, revert it or delete it with git.

## Checklist before launch (Phase 4)

- [ ] Secret-scanner test corpus (AWS, GitHub, Stripe, OpenAI/Anthropic keys, PEM blocks, `.env` lines)
- [ ] Prompt-injection test repos (instructions in README, code comments, CLAUDE.md)
- [ ] Leak test: account with private + public repos → public profile/skills/card contain zero private identifiers
- [ ] `dna install` refuses scripts, executables and `allowed-tools`
- [ ] Dependency audit, CSP headers, `noindex` on unlisted analyses
