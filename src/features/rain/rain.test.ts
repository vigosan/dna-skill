import { describe, expect, it } from "vitest";
import { createRain, stepRain, trailOf } from "./rain";

function seeded(state = 1) {
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

describe("createRain", () => {
  it("drops one stream per column, so the whole page is covered", () => {
    const drops = createRain(40, 30, seeded());
    expect(drops.map((drop) => drop.column)).toEqual(Array.from({ length: 40 }, (_, i) => i));
  });

  it("only rains DNA bases, so it reads as dna and not as generic code", () => {
    createRain(40, 30, seeded()).forEach((drop) => drop.glyphs.forEach((glyph) => expect("ATGC").toContain(glyph)));
  });

  it("starts streams at different heights, so they don't fall as one flat line", () => {
    const heads = createRain(40, 30, seeded()).map((drop) => Math.round(drop.head));
    expect(new Set(heads).size).toBeGreaterThan(10);
  });
});

describe("stepRain", () => {
  it("moves each stream down by its own speed", () => {
    const [drop] = createRain(1, 30, seeded());
    const [next] = stepRain([drop], 30, 0.5, seeded(7));
    expect(next.head).toBeCloseTo(drop.head + drop.speed * 0.5);
  });

  it("sends a stream back above the page once its tail has left the bottom, so the rain never runs out", () => {
    const [drop] = createRain(1, 30, seeded());
    const [next] = stepRain([{ ...drop, head: 30 + drop.length + 1 }], 30, 0.016, seeded(7));
    expect(next.head).toBeLessThan(0);
  });
});

describe("trailOf", () => {
  it("fades from the head up, which is what makes a stream look like it's falling", () => {
    const [drop] = createRain(1, 30, seeded());
    const trail = trailOf({ ...drop, head: 20 });
    expect(trail[0].row).toBe(20);
    expect(trail[0].alpha).toBe(1);
    trail.slice(1).forEach((cell, i) => {
      expect(cell.row).toBe(trail[i].row - 1);
      expect(cell.alpha).toBeLessThan(trail[i].alpha);
    });
  });
});
