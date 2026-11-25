export const ASCII_RAMP = " .:-=+*#%@";

export interface HelixOptions {
  cols: number;
  rows: number;
  angle: number;
}

const CELL_WIDTH = 0.6;
const CELL_HEIGHT = 1.2;
const AXIS_ANGLE = (18 * Math.PI) / 180;
const TURNS = 3.2;
const RUNGS_PER_TURN = 11;
const TUBE_RADIUS = 0.22;
const STRAND_STEP = 0.12;
const RUNG_STEP = 0.04;

export function helixFrame(seed: string, { cols, rows, angle }: HelixOptions): string[] {
  const random = mulberry32(hashSeed(seed));
  const phase = random() * Math.PI * 2;

  const width = cols * CELL_WIDTH;
  const height = rows * CELL_HEIGHT;
  const length = Math.hypot(width, height) * 1.1;
  const radius = Math.min(width, height) * 0.26;
  const frequency = (Math.PI * 2 * TURNS) / length;

  const axis = { x: Math.cos(AXIS_ANGLE), y: -Math.sin(AXIS_ANGLE) };
  const normal = { x: Math.sin(AXIS_ANGLE), y: Math.cos(AXIS_ANGLE) };

  const depth = Array.from({ length: rows }, () => new Array<number>(cols).fill(-Infinity));
  const light = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));

  const plot = (x: number, y: number, z: number, intensity: number) => {
    const col = Math.floor(x / CELL_WIDTH);
    const row = Math.floor(y / CELL_HEIGHT);
    if (row < 0 || row >= rows || col < 0 || col >= cols || z <= depth[row][col]) return;
    depth[row][col] = z;
    light[row][col] = intensity;
  };

  const strandPoint = (s: number, strand: number) => {
    const theta = frequency * s + angle + phase + strand * Math.PI;
    const offset = radius * Math.cos(theta);
    return {
      x: width / 2 + axis.x * s + normal.x * offset,
      y: height / 2 + axis.y * s + normal.y * offset,
      z: Math.sin(theta),
    };
  };

  const rungSpacing = length / (TURNS * RUNGS_PER_TURN);
  const rungOffset = random() * rungSpacing;
  for (let s = -length / 2 + rungOffset; s < length / 2; s += rungSpacing) {
    if (random() < 0.12) continue;
    const a = strandPoint(s, 0);
    const b = strandPoint(s, 1);
    for (let t = 0; t <= 1; t += RUNG_STEP) {
      const z = a.z + (b.z - a.z) * t;
      plot(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, z - 0.05, 0.22 + 0.33 * ((z + 1) / 2));
    }
  }

  for (let s = -length / 2; s < length / 2; s += STRAND_STEP) {
    for (const strand of [0, 1]) {
      const point = strandPoint(s, strand);
      const intensity = 0.3 + 0.7 * ((point.z + 1) / 2);
      for (let spread = -1; spread <= 1; spread += 0.25) {
        const bulge = Math.sqrt(1 - spread * spread);
        const offset = spread * TUBE_RADIUS * radius;
        plot(
          point.x + normal.x * offset,
          point.y + normal.y * offset,
          point.z + bulge * TUBE_RADIUS,
          intensity * (0.55 + 0.45 * bulge),
        );
      }
    }
  }

  return light.map((row) => row.map((value) => ASCII_RAMP[Math.round(value * (ASCII_RAMP.length - 1))]).join(""));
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
