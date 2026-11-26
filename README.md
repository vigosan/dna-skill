# dna

**Every developer is a skill.** dna reads how you work (your GitHub, the rules you already wrote for your agents, a few answers) and turns it into an evidence-backed Developer DNA and personalised [Agent Skills](https://agentskills.io) any agent can use.

[dna.vicent.io](https://dna.vicent.io) · An indie project by [vicent.io](https://vicent.io)

## Status

- **Web:** live. The landing page, plus profiles read from each user's public `github.com/<user>/dna` repo (first one: [@vigosan](https://dna.vicent.io/@vigosan)), with share cards.
- **Engine:** in progress. `pnpm dna:read <user>` selects repos, detects technologies and extracts the rules you wrote for agents.
- **`npx getdna` and `ssh dna.vicent.io`:** not live yet.

See [docs/ROADMAP.md](docs/ROADMAP.md) and the [terminal-first design](docs/superpowers/specs/2026-11-26-dna-terminal-design.md).

## Privacy, verifiable

dna is open source so you don't have to trust it. Each guarantee is enforced in code:

| Guarantee | Where |
|---|---|
| Only GitHub (read-only) and the Claude API are reachable; anything else is refused | [`src/lib/net/guarded-fetch.ts`](src/lib/net/guarded-fetch.ts) |
| Every request is appended to `~/.dna/audit.log`, never bodies or credentials | [`src/lib/net/audit-log.ts`](src/lib/net/audit-log.ts) |
| Secrets are redacted before anything is stored or sent | [`src/features/security/secrets.ts`](src/features/security/secrets.ts) |
| Only manifests, file names and your agent instructions are read, never source code | [`src/lib/github/collect.ts`](src/lib/github/collect.ts) |
| You see the exact text before it goes to the AI; `--dry-run` sends nothing | [`scripts/read-dna.mts`](scripts/read-dna.mts) |

The full threat model is in [docs/SECURITY.md](docs/SECURITY.md); the plain-language version is at [dna.vicent.io/privacy](https://dna.vicent.io/privacy).

## Development

```bash
pnpm install
pnpm dev          # web on http://localhost:3000
pnpm test         # unit tests (Vitest)
pnpm test:e2e     # end-to-end (Playwright, reads fixtures from tests/fixtures/profiles)
pnpm lint && pnpm typecheck
pnpm dna:read vigosan --rules --dry-run   # engine, showing what would be sent
```

Copy `.env.example` to `.env.local`. `ANTHROPIC_API_KEY` is needed for `--rules`; `GITHUB_TOKEN` is optional and raises GitHub rate limits.

## Docs

| Doc | What it covers |
|---|---|
| [PRODUCT](docs/PRODUCT.md) | Vision, journey, archetypes, sharing |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Terminal doors, GitHub-hosted profiles, web, stack |
| [DEVELOPER-DNA](docs/DEVELOPER-DNA.md) | DNA schema, confidence, projections, the helix |
| [INTELLIGENCE-ENGINE](docs/INTELLIGENCE-ENGINE.md) | Collection → detection → LLM interpretation → DNA → skills |
| [SKILL-REGISTRY](docs/SKILL-REGISTRY.md) | Agent Skills compliance and generation guards |
| [SECURITY](docs/SECURITY.md) | Threat model, data handling, user controls |
| [ROADMAP](docs/ROADMAP.md) | What's done and what's next |

## License

[MIT](LICENSE)
