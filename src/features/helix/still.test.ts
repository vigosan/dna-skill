import { describe, expect, it } from "vitest";
import { sequenceFor } from "./helix";
import { strandAlpha, stillFrame } from "./still";

const BOX = { width: 460, height: 520 };

describe("stillFrame", () => {
  it("draws the same frame every time, so a profile's card never changes between shares", () => {
    expect(stillFrame("dna:vigosan", sequenceFor("vigosan"), BOX)).toEqual(stillFrame("dna:vigosan", sequenceFor("vigosan"), BOX));
  });

  it("spells the bases it is given in its base pairs, like the live helix", () => {
    const { bases } = stillFrame("dna:vigosan", sequenceFor("vigosan"), BOX);
    const left = bases.filter((_, i) => i % 2 === 0).map((base) => base.glyph);
    expect(left).toEqual(sequenceFor("vigosan"));
  });

  it("keeps every mark inside the box with a usable opacity", () => {
    const { dots, bases } = stillFrame("dna:vigosan", sequenceFor("vigosan"), BOX);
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

  it("draws the human strand faint while there is no human DNA, so the missing half reads as pending", () => {
    const drawn = stillFrame("dna:vigosan", sequenceFor("vigosan"), BOX);
    const pending = stillFrame("dna:vigosan", sequenceFor("vigosan"), BOX, "pending");
    const total = (frame: typeof drawn) => [...frame.dots, ...frame.bases].reduce((sum, mark) => sum + mark.alpha, 0);
    expect(total(pending)).toBeLessThan(total(drawn) * 0.8);
    expect(pending.bases[0].alpha).toBeCloseTo(drawn.bases[0].alpha);
    expect(pending.bases[1].alpha).toBeLessThan(drawn.bases[1].alpha);
  });
});

describe("strandAlpha", () => {
  it("dims only the human strand's dots and bases, leaving the technical strand and the bonds untouched", () => {
    expect(strandAlpha({ kind: "strand", t: 1 }, "pending")).toBeLessThan(1);
    expect(strandAlpha({ kind: "base", t: 0.8 }, "pending")).toBeLessThan(1);
    expect(strandAlpha({ kind: "strand", t: 0 }, "pending")).toBe(1);
    expect(strandAlpha({ kind: "bond", t: 0.6 }, "pending")).toBe(1);
    expect(strandAlpha({ kind: "strand", t: 1 }, "drawn")).toBe(1);
  });
});
