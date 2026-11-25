import { sampleRings } from "./fingerprint";

export const ASCII_RAMP = " .:-=+*#%@";

export interface AsciiOptions {
  cols: number;
  rows: number;
  lobes?: number;
  bands?: number;
}

const CELL_WIDTH = 0.6;
const CELL_HEIGHT = 1.2;
const ANGLE_SAMPLES = 360;

export function asciiFingerprint(seed: string, { cols, rows, lobes, bands = 8 }: AsciiOptions): string[] {
  const rings = sampleRings(seed, { rings: bands, samples: ANGLE_SAMPLES, lobes });
  const radius = Math.min(cols * CELL_WIDTH, rows * CELL_HEIGHT) / 2;

  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => {
      const x = ((col + 0.5 - cols / 2) * CELL_WIDTH) / radius;
      const y = ((row + 0.5 - rows / 2) * CELL_HEIGHT) / radius;
      const intensity = intensityAt(rings, Math.hypot(x, y), Math.atan2(y, x));
      return ASCII_RAMP[Math.round(intensity * (ASCII_RAMP.length - 1))];
    }).join(""),
  );
}

function intensityAt(rings: number[][], distance: number, angle: number) {
  const sample = Math.round(((angle + Math.PI / 2) / (Math.PI * 2)) * ANGLE_SAMPLES + ANGLE_SAMPLES) % ANGLE_SAMPLES;
  const radii = rings.map((ring) => ring[sample]);
  const inner = radii[0];
  const outer = radii[radii.length - 1];

  if (distance > outer) {
    return clamp(1 - (distance - outer) / 0.04) * 0.45;
  }
  if (distance < inner) {
    return clamp(1 - (inner - distance) / (inner * 0.4));
  }

  const band = radii.findIndex((r, i) => distance >= r && distance < (radii[i + 1] ?? Infinity));
  const position = band + (distance - radii[band]) / (radii[band + 1] - radii[band]);
  const stripe = 0.5 + 0.5 * Math.cos(position * Math.PI * 2);
  const fade = 1 - 0.45 * (position / (radii.length - 1));
  return clamp(stripe * fade);
}

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}
