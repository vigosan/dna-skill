import { describe, expect, it } from "vitest";
import { createParticles, project, sequenceFor } from "./helix";

const BOX = { width: 600, height: 640 };
const PAIRS = new Set(["A-T", "T-A", "G-C", "C-G"]);

describe("createParticles", () => {
  it("builds the same helix for the same seed so a profile always looks the same", () => {
    expect(createParticles("octocat")).toEqual(createParticles("octocat"));
  });

  it("gives each seed its own base sequence", () => {
    const bases = (seed: string) =>
      createParticles(seed)
        .filter((p) => p.kind === "base")
        .map((p) => p.glyph)
        .join("");
    expect(bases("octocat")).not.toBe(bases("torvalds"));
  });

  it("spells the bases it is given, so a profile's helix can carry its DNA instead of a name", () => {
    const given = sequenceFor("someone else");
    const left = createParticles("octocat", given).filter((p) => p.kind === "base" && p.t < 0.5).map((p) => p.glyph);
    expect(left).toEqual(given);
  });

  it("pairs bases like real DNA: A with T and G with C", () => {
    const bases = createParticles("pairs").filter((p) => p.kind === "base");
    const rungs = Map.groupBy(bases, (p) => p.s);
    rungs.forEach((pair) => {
      const [left, right] = [...pair].sort((a, b) => a.t - b.t);
      expect(PAIRS.has(`${left.glyph}-${right.glyph}`)).toBe(true);
    });
  });
});

describe("sequenceFor", () => {
  it("spells one base per rung so the typed username can rewrite the whole helix", () => {
    const rungs = createParticles("x").filter((p) => p.kind === "base").length / 2;
    expect(sequenceFor("octocat")).toHaveLength(rungs);
  });

  it("is stable for the same username and changes as the visitor keeps typing", () => {
    expect(sequenceFor("octo")).toEqual(sequenceFor("octo"));
    expect(sequenceFor("octo")).not.toEqual(sequenceFor("octoc"));
  });

  it("matches the bases the helix is built with for that seed", () => {
    const left = createParticles("octocat").filter((p) => p.kind === "base" && p.t < 0.5).map((p) => p.glyph);
    expect(left).toEqual(sequenceFor("octocat"));
  });
});

describe("project", () => {
  const particles = createParticles("dna");

  it("keeps every particle inside the box at any rotation", () => {
    for (const angle of [0, 1, 2, 3, 4, 5]) {
      particles.forEach((particle) => {
        const { x, y, depth } = project(particle, angle, BOX);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(BOX.width);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(BOX.height);
        expect(depth).toBeGreaterThanOrEqual(0);
        expect(depth).toBeLessThanOrEqual(1);
      });
    }
  });

  it("runs from bottom-left to top-right like the reference image", () => {
    const strand = particles.filter((p) => p.kind === "strand").sort((a, b) => a.s - b.s);
    const start = project(strand[0], 0, BOX);
    const end = project(strand.at(-1)!, 0, BOX);
    expect(start.x).toBeLessThan(BOX.width / 2);
    expect(start.y).toBeGreaterThan(BOX.height / 2);
    expect(end.x).toBeGreaterThan(BOX.width / 2);
    expect(end.y).toBeLessThan(BOX.height / 2);
  });

  it("offsets the two strands like real DNA, so the twist shows a major and a minor groove", () => {
    const pair = particles.filter((p) => p.kind === "strand" && p.s === 0);
    const [a, b] = pair.map((p) => project(p, 0, BOX));
    const centre = { x: BOX.width / 2, y: BOX.height / 2 };
    const separation = Math.hypot(a.x - b.x, a.y - b.y);
    const diameter = 2 * Math.max(Math.hypot(a.x - centre.x, a.y - centre.y), Math.hypot(b.x - centre.x, b.y - centre.y));
    expect(separation).toBeLessThan(diameter * 0.98);
  });

  it("fades the ends so the helix dissolves instead of being cut off", () => {
    const strand = particles.filter((p) => p.kind === "strand");
    const end = project(strand.find((p) => p.s === -0.5)!, 0, BOX);
    const middle = project(strand.find((p) => p.s === 0)!, 0, BOX);
    expect(end.fade).toBe(0);
    expect(middle.fade).toBe(1);
  });

  it("moves particles as the helix rotates", () => {
    const particle = particles.find((p) => p.kind === "strand")!;
    expect(project(particle, 0, BOX)).not.toEqual(project(particle, 1, BOX));
  });
});
