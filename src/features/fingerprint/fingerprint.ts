export interface FingerprintOptions {
  rings?: number;
  samples?: number;
  size?: number;
  lobes?: number;
}

export interface Fingerprint {
  size: number;
  rings: string[];
}

const CORE_SCALE = 0.14;
const CORE_AMPLITUDE = 0.2;
const MAX_DISTORTION = 1 + CORE_AMPLITUDE;
const PADDING = 4;

export function createFingerprint(seed: string, options: FingerprintOptions = {}): Fingerprint {
  const size = options.size ?? 400;
  const center = size / 2;
  const maxRadius = center - PADDING;
  const rings = sampleRings(seed, options).map((radii) => {
    const points = radii.map((radius, i) => {
      const angle = angleAt(i, radii.length);
      const x = center + radius * maxRadius * Math.cos(angle);
      const y = center + radius * maxRadius * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `M${points.join("L")}Z`;
  });
  return { size, rings };
}

export function sampleRings(seed: string, options: FingerprintOptions = {}): number[][] {
  const ringCount = options.rings ?? 30;
  const samples = options.samples ?? 96;
  const random = mulberry32(hashSeed(seed));

  const seededLobes = 3 + Math.floor(random() * 3);
  const lobes = options.lobes ?? seededLobes;
  const corePhase = random() * Math.PI * 2;
  const outerHarmonics = [
    { k: 1, amplitude: 0.04 + random() * 0.06, phase: random() * Math.PI * 2 },
    { k: 2, amplitude: 0.03 + random() * 0.04, phase: random() * Math.PI * 2 },
    { k: 3, amplitude: random() * 0.03, phase: random() * Math.PI * 2 },
  ];

  const core = (angle: number) => CORE_AMPLITUDE * Math.cos(lobes * angle + corePhase);
  const outer = (angle: number) =>
    outerHarmonics.reduce((sum, h) => sum + h.amplitude * Math.cos(h.k * angle + h.phase), 0);

  return Array.from({ length: ringCount }, (_, ring) => {
    const t = ringCount === 1 ? 1 : ring / (ringCount - 1);
    const scale = CORE_SCALE + (1 - CORE_SCALE) * t;
    return Array.from({ length: samples }, (_, i) => {
      const angle = angleAt(i, samples);
      const outerWeight = 1 - (1 - t) ** 2;
      const distortion = (1 - outerWeight) * core(angle) + outerWeight * outer(angle);
      return (scale * (1 + distortion)) / MAX_DISTORTION;
    });
  });
}

function angleAt(index: number, samples: number) {
  return (index / samples) * Math.PI * 2 - Math.PI / 2;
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
