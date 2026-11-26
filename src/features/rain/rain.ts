export interface Drop {
  column: number;
  head: number;
  speed: number;
  length: number;
  glyphs: string[];
}

const BASES = ["A", "T", "G", "C"];
const MIN_SPEED = 3;
const SPEED_RANGE = 9;
const MIN_LENGTH = 6;
const LENGTH_RANGE = 14;

function spawn(column: number, rows: number, random: () => number, head: number): Drop {
  const length = MIN_LENGTH + Math.floor(random() * LENGTH_RANGE);
  return {
    column,
    head,
    speed: MIN_SPEED + random() * SPEED_RANGE,
    length,
    glyphs: Array.from({ length: rows + length }, () => BASES[Math.floor(random() * BASES.length)]),
  };
}

export function createRain(columns: number, rows: number, random: () => number): Drop[] {
  return Array.from({ length: columns }, (_, column) => spawn(column, rows, random, random() * (rows + MIN_LENGTH) - MIN_LENGTH));
}

export function stepRain(drops: Drop[], rows: number, dt: number, random: () => number): Drop[] {
  return drops.map((drop) => {
    const head = drop.head + drop.speed * dt;
    if (head - drop.length <= rows) return { ...drop, head };
    return spawn(drop.column, rows, random, -random() * rows * 0.5 - 1);
  });
}

export function trailOf(drop: Drop) {
  const top = Math.floor(drop.head);
  return Array.from({ length: drop.length }, (_, k) => ({
    row: top - k,
    glyph: drop.glyphs[Math.abs(top - k) % drop.glyphs.length],
    alpha: 1 - k / drop.length,
  }));
}
