# Product

> **Every developer is a skill.** Turn your GitHub into AI skills.
> dna.vicent.io · an indie project by vicent.io

## What it is

GitHub shows what developers built. LinkedIn shows where they worked. **dna shows how they work**, and turns that into portable [Agent Skills](https://agentskills.io) that Claude Code, Codex and compatible agents can use.

Not a résumé generator, not a stats dashboard. The output is a useful artifact (skills) plus an identity people want to share (archetype + fingerprint).

## Pillars

| Pillar | Delivered by |
|---|---|
| Discovery | Evidence-backed Developer DNA, archetype with visible reasons |
| Utility | Personalised, spec-compliant SKILL.md package |
| Virality | Deterministic fingerprint, social cards, README embed, profile links |

## Core journey (MVP, terminal-first)

1. Run `npx <package>` locally, or `ssh dna.vicent.io` with nothing to install.
2. dna reads your GitHub (and, locally, your private repos and agent files), showing real progress.
3. A short interview (4–6 questions) settles what the evidence can't.
4. See the result in the terminal: archetype + why, rules with their sources, the helix.
5. Install your skills (locally) or copy the install command (SSH).
6. Publish to your own `<user>/dna` repo; the web shows it at `/@username` with cards. On SSH, publishing is required to keep anything.

The web explains dna, shows how to install it and create a profile, and is where people search for each other and get recommendations. See the [design](./superpowers/specs/2026-11-26-dna-terminal-design.md).

## Sources of a Developer DNA

Code shows what someone does; it doesn't show why. In order of signal:

1. **Instructions the developer already wrote for agents:** CLAUDE.md, AGENTS.md, existing skills. These are their rules in their own words.
2. **Interview:** 4–6 questions generated from contradictions and gaps in the evidence. Answers become confirmed preferences.
3. **Code review comments and commit messages:** standards and taste.
4. **Code:** stack, structure, tests, CI. This is the base layer and the proof for everything else.

Every rule in a skill and on a profile shows where it came from: “confirmed by @user” or “observed in N repos”. The proof of concept in `profiles/vigosan/` showed that code alone gets important things wrong (stack by count, layering, scope of taste) and that four questions fix them.

## Archetypes

Sixteen archetypes (see spec list). Each one has a name, one-line motto, palette shift, lobe count for the fingerprint core, and **transparent criteria** over evidence (see INTELLIGENCE-ENGINE.md §E). The UI always shows which criteria matched. Archetypes are framed as “how your public work reads”, never as personality or skill rankings. Fallback when evidence is thin: *The Full Stack Explorer* with an explicit note.

## Honesty rules (non-negotiable)

- No fabricated statistics, percentages or competency levels. Numbers on screen are counts we can trace (repos analysed, skills generated, repos per technology).
- Demo data is always labelled “Example”.
- Every profile lists its analysis limitations.
- Progress bars reflect backend stages, never timers.

## Sharing

- Card formats: X 1200×675, OG 1200×630, square 1080×1080; PNG download; dark/light.
- Share copy (X): “Apparently, I'm The Product Architect. dna analyzed my GitHub and turned my engineering patterns into personalized AI Agent Skills. What's your Developer DNA? dna.vicent.io/@username”
- README embed:
  ```html
  <a href="https://dna.vicent.io/@username">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://dna.vicent.io/api/card/username?theme=dark">
      <img alt="My Developer DNA" src="https://dna.vicent.io/api/card/username?theme=light">
    </picture>
  </a>
  ```
- Profile links carry `?ref=username`; referral visits and referral → analysis conversion are tracked.

## Metrics (MVP)

Analysis started → completed; result viewed; skill downloaded; card downloaded; share clicked (by channel); claim started → completed; profile published; referral visits; referral → analysis; returning users (7/30 d). Watch specifically: **drop-off between “share clicked” and “claim completed”**. If it's high, revisit the anonymous-sharing boundary in ARCHITECTURE.md.

## Business model

Free at launch. Pro (private repos, Living Skills, interview, history), Teams and Marketplace are future work. No payments in MVP.

## Launch

Show HN: “I built a tool that turns your GitHub into personalized AI agent skills.” Lead with the open standard, evidence-based method, transparent methodology page, privacy, and practical skills. No claims about replicating human judgment. In-product feedback link from day one.
