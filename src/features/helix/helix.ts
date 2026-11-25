export type ParticleKind = "strand" | "base" | "bond";

export interface Particle {
  kind: ParticleKind;
  s: number;
  t: number;
  glyph: string;
  weight: number;
}

export interface Box {
  width: number;
  height: number;
}

const STRAND_DOTS = 200;
const RUNGS = 22;
const TURNS = 2.2;
const LENGTH_SHARE = 0.72;
const RADIUS_SHARE = 0.12;
const GROOVE = Math.PI * 0.78;
const END_FADE = 0.12;
const COMPLEMENT: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const BASES = Object.keys(COMPLEMENT);

export function createParticles(seed: string, bases: string[] = sequenceFor(seed)): Particle[] {
  const random = mulberry32(hashSeed(seed));
  const weight = () => 0.6 + random() * 0.8;
  const particles: Particle[] = [];

  for (let i = 0; i <= STRAND_DOTS; i++) {
    const s = i / STRAND_DOTS - 0.5;
    particles.push({ kind: "strand", s, t: 0, glyph: "·", weight: weight() });
    particles.push({ kind: "strand", s, t: 1, glyph: "·", weight: weight() });
  }

  bases.forEach((base, j) => {
    const s = (j + 0.5) / RUNGS - 0.5;
    particles.push({ kind: "base", s, t: 0.2, glyph: base, weight: weight() });
    particles.push({ kind: "base", s, t: 0.8, glyph: complementOf(base), weight: weight() });
    for (const t of [0.4, 0.5, 0.6]) {
      particles.push({ kind: "bond", s, t, glyph: "·", weight: weight() });
    }
  });

  return particles;
}

export function sequenceFor(text: string): string[] {
  const random = mulberry32(hashSeed(`sequence:${text}`));
  return Array.from({ length: RUNGS }, () => BASES[Math.floor(random() * BASES.length)]);
}

export function complementOf(base: string) {
  return COMPLEMENT[base];
}

export function project(particle: Particle, angle: number, { width, height }: Box) {
  const diagonal = Math.hypot(width, height);
  const axis = { x: width / diagonal, y: -height / diagonal };
  const normal = { x: height / diagonal, y: width / diagonal };
  const length = diagonal * LENGTH_SHARE;
  const radius = Math.min(width, height) * RADIUS_SHARE;
  const theta = Math.PI * 2 * TURNS * particle.s + angle;
  const along = particle.s * length;

  const offsetA = radius * Math.cos(theta);
  const offsetB = radius * Math.cos(theta + GROOVE);
  const offset = offsetA + (offsetB - offsetA) * particle.t;
  const depth = Math.sin(theta) + (Math.sin(theta + GROOVE) - Math.sin(theta)) * particle.t;

  return {
    x: width / 2 + axis.x * along + normal.x * offset,
    y: height / 2 + axis.y * along + normal.y * offset,
    depth: (depth + 1) / 2,
    fade: smoothstep(Math.min(1, (0.5 - Math.abs(particle.s)) / END_FADE)),
  };
}

function smoothstep(value: number) {
  const x = Math.max(0, value);
  return x * x * (3 - 2 * x);
}

function hashSeed(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(state: number) {
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
