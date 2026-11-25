export const ARCHETYPES: Record<string, string> = {
  architect: "The Architect",
  "indie-hacker": "The Indie Hacker",
  "product-architect": "The Product Architect",
  "code-purist": "The Code Purist",
  "pixel-perfectionist": "The Pixel Perfectionist",
  "automation-wizard": "The Automation Wizard",
  "performance-hunter": "The Performance Hunter",
  polyglot: "The Polyglot",
  "open-source-builder": "The Open Source Builder",
  "systems-thinker": "The Systems Thinker",
  "rapid-prototyper": "The Rapid Prototyper",
  "quality-guardian": "The Quality Guardian",
  "infrastructure-engineer": "The Infrastructure Engineer",
  "full-stack-explorer": "The Full Stack Explorer",
  minimalist: "The Minimalist",
  "integration-specialist": "The Integration Specialist",
};

export function archetypeName(id: string) {
  return ARCHETYPES[id] ?? ARCHETYPES["full-stack-explorer"];
}
