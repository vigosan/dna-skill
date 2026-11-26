import { createParticles, project, type Box, type Particle, type ParticleKind } from "./helix";

const STILL_ANGLE = 0.6;
const PENDING_STRAND_ALPHA = 0.22;

export type HumanStrand = "pending" | "drawn";

export function strandAlpha({ kind, t }: Pick<Particle, "kind" | "t">, human: HumanStrand) {
  return human === "pending" && kind !== "bond" && t > 0.5 ? PENDING_STRAND_ALPHA : 1;
}

const DESIGNED_SIZE = 380;

export function markScale({ width, height }: Box) {
  return Math.max(1, Math.min(width, height) / DESIGNED_SIZE);
}

export function appearance(kind: ParticleKind, depth: number, fade: number, scale = 1) {
  const alpha = (0.12 + 0.78 * depth) * fade;
  if (kind === "base") return { alpha: alpha * 0.75, size: (7 + 2 * depth) * scale };
  if (kind === "strand") return { alpha, size: (0.45 + 0.8 * depth) * scale };
  return { alpha: alpha * 0.6, size: (0.35 + 0.35 * depth) * scale };
}

export function stillFrame(seed: string, bases: string[], box: Box, human: HumanStrand = "drawn") {
  const particles = createParticles(seed, bases);
  const dots: { x: number; y: number; radius: number; alpha: number }[] = [];
  const glyphs: { x: number; y: number; glyph: string; size: number; alpha: number }[] = [];

  particles.forEach((particle) => {
    const { x, y, depth, fade } = project(particle, STILL_ANGLE, box);
    const { size, ...look } = appearance(particle.kind, depth, fade);
    const alpha = look.alpha * strandAlpha(particle, human);
    if (particle.kind === "base") glyphs.push({ x, y, glyph: particle.glyph, size, alpha });
    else dots.push({ x, y, radius: size, alpha });
  });

  return { dots, bases: glyphs };
}
