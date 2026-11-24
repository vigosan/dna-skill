import { describe, expect, it } from "vitest";
import { createFingerprint, sampleRings } from "./fingerprint";

describe("createFingerprint", () => {
  it("returns identical geometry for the same seed so a shared DNA version always looks the same", () => {
    expect(createFingerprint("dna:octocat:1.0")).toEqual(createFingerprint("dna:octocat:1.0"));
  });

  it("returns different geometry for different seeds so two developers never share a fingerprint", () => {
    const a = createFingerprint("dna:octocat:1.0");
    const b = createFingerprint("dna:torvalds:1.0");
    expect(a.rings).not.toEqual(b.rings);
  });

  it("changes when the DNA version changes so profile evolution is visible", () => {
    expect(createFingerprint("dna:octocat:1.0").rings).not.toEqual(createFingerprint("dna:octocat:1.1").rings);
  });

  it("draws the requested number of closed rings", () => {
    const { rings } = createFingerprint("seed", { rings: 12 });
    expect(rings).toHaveLength(12);
    rings.forEach((d) => expect(d.trim().endsWith("Z")).toBe(true));
  });

  it("keeps every ring strictly inside the next one so lines never cross", () => {
    const rings = sampleRings("crossing-check", { rings: 30, samples: 180 });
    for (let i = 0; i < rings.length - 1; i++) {
      rings[i].forEach((radius, angleIndex) => {
        expect(radius).toBeLessThan(rings[i + 1][angleIndex]);
      });
    }
  });

  it.each(["octocat", "torvalds", "exampledev", "devdna:hero"])(
    "keeps ring spacing even for %s so lines never bunch into a moiré at small sizes",
    (seed) => {
      const rings = sampleRings(seed, { rings: 30, samples: 180 });
      const averageGap = (rings.at(-1)![0] - rings[0][0]) / (rings.length - 1);
      for (let i = 0; i < rings.length - 1; i++) {
        rings[i].forEach((radius, angleIndex) => {
          expect(rings[i + 1][angleIndex] - radius).toBeGreaterThan(averageGap * 0.5);
        });
      }
    },
  );

  it("stays within the view box so cards and avatars never clip the mark", () => {
    const size = 400;
    const { rings } = createFingerprint("bounds", { size });
    const coordinates = rings.flatMap((d) => d.match(/-?\d+(\.\d+)?/g)!.map(Number));
    coordinates.forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(size);
    });
  });

  it("uses the requested number of core lobes so archetypes can shape the centre", () => {
    const three = sampleRings("lobes", { rings: 30, samples: 360, lobes: 3 })[0];
    const five = sampleRings("lobes", { rings: 30, samples: 360, lobes: 5 })[0];
    expect(countLocalMaxima(three)).toBe(3);
    expect(countLocalMaxima(five)).toBe(5);
  });
});

function countLocalMaxima(values: number[]) {
  return values.filter((value, i) => {
    const prev = values[(i - 1 + values.length) % values.length];
    const next = values[(i + 1) % values.length];
    return value > prev && value >= next;
  }).length;
}
