import { complementOf, createParticles, project, sequenceFor, type Box, type ParticleKind } from "./helix";

const STILL_ANGLE = 0.6;

export function appearance(kind: ParticleKind, depth: number, fade: number) {
  const alpha = (0.12 + 0.78 * depth) * fade;
  if (kind === "base") return { alpha: alpha * 0.75, size: 7 + 2 * depth };
  if (kind === "strand") return { alpha, size: 0.45 + 0.8 * depth };
  return { alpha: alpha * 0.6, size: 0.35 + 0.35 * depth };
}

export function stillFrame(seed: string, sequence: string, box: Box) {
  const particles = createParticles(seed);
  const glyphs = sequenceFor(sequence).flatMap((base) => [base, complementOf(base)]);
  const dots: { x: number; y: number; radius: number; alpha: number }[] = [];
  const bases: { x: number; y: number; glyph: string; size: number; alpha: number }[] = [];

  particles.forEach((particle) => {
    const { x, y, depth, fade } = project(particle, STILL_ANGLE, box);
    const { alpha, size } = appearance(particle.kind, depth, fade);
    if (particle.kind === "base") bases.push({ x, y, glyph: glyphs[bases.length], size, alpha });
    else dots.push({ x, y, radius: size, alpha });
  });

  return { dots, bases };
}
