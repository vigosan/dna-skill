# Proof of concept: @vigosan's DNA

Hand-built on 2026-11-25 to test whether a developer's skill can be generated from their work before building the pipeline.

## How it was made

1. **GitHub (public only):** 16 original repositories pushed since mid-2024 with `gh api`, covering manifests, configs, CI workflows, test file names, agent instruction files and commit subjects. No private repositories were read.
2. **His own rules:** the global `CLAUDE.md` published in `vigosan/dotfiles`, plus project CLAUDE.md files (welist-io, miguelsoro-com). These were the highest-signal source.
3. **Interview:** 4 questions that resolved contradictions the code couldn't (stack, layering, TDD scope, design scope).
4. **Writing:** three skills, each rule with provenance and confidence in `references/evidence.md`. All three pass `skills-ref validate`.

## Contents

```
developer-dna.json          structured DNA (identity, archetype, technologies, confirmed preferences, uncertainties, scope)
dna-skills/
  manifest.json
  vigosan-methodology/      how he works: TDD, layers, surgical changes, honest reporting, commits
  vigosan-frontend/         React/TS/Tailwind, TanStack Query data layer, testing
  vigosan-product-design/   black & white, minimal, motion — own products only
  vigosan-character/        how he thinks, decides and communicates (character layer)
```

## Try it

```bash
cp -R profiles/vigosan/dna-skills/vigosan-* ~/.claude/skills/
```

Then give Claude Code a small task in a fresh repo and check whether the result follows the rules without being told.

## What it taught us

- Developer-written agent instructions beat code analysis; the pipeline must look for them first.
- The code alone would have got the stack wrong (Next.js by count), missed the layering rule and over-applied the design taste. The interview fixed all three with 4 questions.
