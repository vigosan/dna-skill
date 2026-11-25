# Evidence for @vigosan's skills

Analysed 2026-11-25: 16 public, original repositories pushed since mid-2024; @vigosan authored ≥ 90 % of default-branch commits in 14 of them. Private repositories (14) were not read.

Provenance: **confirmed** = written or answered by him · **observed** = seen in code · **inferred** = interpreted from code.

| Rule | Provenance | Confidence | Evidence |
|---|---|---|---|
| TDD always, red first | confirmed | high | Global `CLAUDE.md` (dotfiles/dot_claude), interview answer, miguelsoro-com CLAUDE.md "TDD (red first)" |
| Tests encode why | confirmed + observed | high | Global CLAUDE.md; miguelsoro-com CLAUDE.md; test names in welist-io `api/auth-mobile.test.ts` |
| `data-testid` selectors | confirmed | high | Global CLAUDE.md |
| Layered architecture always | confirmed | high | Interview answer; miguelsoro-com `domain/ application/ infra/` |
| Ask before choosing a stack | confirmed | high | Interview answer; Next.js in 7 repos vs Vite + TanStack in welist-io and global CLAUDE.md |
| Boring > clever, no speculative features, surgical changes | confirmed | high | Global CLAUDE.md |
| No code comments, no TODOs without issue | confirmed | high | Global CLAUDE.md |
| Critical invariants written down and tested | observed | medium | miguelsoro-com CLAUDE.md (price units, server authority, payment concurrency, migrations first) |
| Run what CI runs before done | observed | high | cuts `release` skill preflight; cuts mobile AGENTS.md; miguelsoro-com gotchas; CI workflows in 5 repos |
| Commit titles, no prefixes, behaviour-first | confirmed + observed | high | Global CLAUDE.md; 0 of 790 recent commit subjects use `feat:`/`fix:` |
| Secrets from 1Password | observed | medium | welist-io CLAUDE.md (`op read`); dotfiles secrets template |
| CLAUDE.md per repo, project skills | observed | high | Agent instructions in 6 repos; skills in cuts and oh-my-dj |
| Makefile as entry point | observed | medium | Makefile in cuts, nada, miguelsoro-com, docker-java |
| React + TS + Tailwind | observed | high | react / tailwindcss in 9 repos, typescript in 8 |
| Services → hooks → views, optimistic update sequence | observed | medium | welist-io CLAUDE.md; miguelsoro-com hooks |
| Expo for mobile | observed | medium | cuts/apps/mobile, welist-io/apps/mobile |
| Vitest + Testing Library | observed | high | vitest in 5 repos, Testing Library in 3, 92 test files in cuts, 67 in welist-io |
| Black and white, no decorative colour | confirmed + observed | high | welist-io UI style guide; this project's direction; interview answer (own products only) |
| Ease-out motion, press feedback | observed | medium | welist-io (`active:scale-[0.96]`); vicent-io commit "Use a stronger ease-out curve across the site" |

## Open questions (not in the skills yet)

- Swift (nada, cuts), C++ (oh-my-dj) and Python (tracklist, vinilos-instagram-discogs) conventions: too few files sampled for a separate skill.
- Code review standards: no public PR review comments found to learn from.
