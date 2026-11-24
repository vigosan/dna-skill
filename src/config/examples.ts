export const EXAMPLE_PROFILE = {
  username: "exampledev",
  seed: "example:exampledev:1.0",
  lobes: 3,
  archetype: "The Product Architect",
  motto: "Build. Simplify. Ship. Repeat.",
  technologies: ["React", "Node.js", "TypeScript"],
  reposAnalysed: 12,
  dnaVersion: "1.0",
  reasons: [
    { criterion: "Ships end-to-end features across UI and API boundaries", repos: 5 },
    { criterion: "Small, modular UI components with typed contracts", repos: 4 },
    { criterion: "Automated tests run in CI before merge", repos: 4 },
  ],
  patterns: [
    { statement: "Co-locates tests next to components", confidence: "high" },
    { statement: "Validates API input at the boundary with schemas", confidence: "medium" },
    { statement: "Prefers server-rendered pages with small client islands", confidence: "medium" },
    { statement: "Documents setup in a short README with make targets", confidence: "low" },
  ],
} as const;

export const EXAMPLE_CARDS = [
  { username: "pixelsmith", seed: "example:pixelsmith:1.0", lobes: 5, archetype: "The Pixel Perfectionist", technologies: ["Vue", "CSS", "Figma API"] },
  { username: "opsfox", seed: "example:opsfox:1.0", lobes: 4, archetype: "The Automation Wizard", technologies: ["Go", "Docker", "GitHub Actions"] },
  { username: "tinyships", seed: "example:tinyships:1.0", lobes: 3, archetype: "The Indie Hacker", technologies: ["Next.js", "Postgres", "Stripe"] },
] as const;

export const EXAMPLE_SKILL = `---
name: frontend-react
description: React + TypeScript component conventions for @exampledev's
  projects. Use when creating or modifying React components, hooks or
  UI tests in a project that does not define stricter conventions.
license: MIT
metadata:
  generator: devdna
  devdna-version: "1.0"
---

# Frontend (React)

## Precedence
1. The current project's conventions win over this skill.
2. Confirmed preferences win over observed defaults.

## Observed defaults
- Co-locate tests next to components as \`*.test.tsx\`.
- Keep components small; extract a hook when state
  logic grows beyond a few lines.

## When not to apply
- Projects with an established design system: follow it.`;
