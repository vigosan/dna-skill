import { describe, expect, it } from "vitest";
import { sequenceFor } from "./helix";
import { stillFrame } from "./still";

const BOX = { width: 460, height: 520 };

describe("stillFrame", () => {
  it("draws the same frame every time, so a profile's card never changes between shares", () => {
    expect(stillFrame("dna:vigosan", "vigosan", BOX)).toEqual(stillFrame("dna:vigosan", "vigosan", BOX));
  });

  it("spells the profile's username in its base pairs, like the live helix", () => {
    const { bases } = stillFrame("dna:vigosan", "vigosan", BOX);
    const left = bases.filter((_, i) => i % 2 === 0).map((base) => base.glyph);
    expect(left).toEqual(sequenceFor("vigosan"));
  });

  it("keeps every mark inside the box with a usable opacity", () => {
    const { dots, bases } = stillFrame("dna:vigosan", "vigosan", BOX);
    expect(dots.length).toBeGreaterThan(200);
    [...dots, ...bases].forEach((mark) => {
      expect(mark.x).toBeGreaterThanOrEqual(0);
      expect(mark.x).toBeLessThanOrEqual(BOX.width);
      expect(mark.y).toBeGreaterThanOrEqual(0);
      expect(mark.y).toBeLessThanOrEqual(BOX.height);
      expect(mark.alpha).toBeGreaterThanOrEqual(0);
      expect(mark.alpha).toBeLessThanOrEqual(1);
    });
  });
});
