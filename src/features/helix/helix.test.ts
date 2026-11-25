import { describe, expect, it } from "vitest";
import { createParticles, project } from "./helix";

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

  it("pairs bases like real DNA: A with T and G with C", () => {
    const bases = createParticles("pairs").filter((p) => p.kind === "base");
    const rungs = Map.groupBy(bases, (p) => p.s);
    rungs.forEach((pair) => {
      const [left, right] = [...pair].sort((a, b) => a.t - b.t);
      expect(PAIRS.has(`${left.glyph}-${right.glyph}`)).toBe(true);
    });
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

  it("moves particles as the helix rotates", () => {
    const particle = particles.find((p) => p.kind === "strand")!;
    expect(project(particle, 0, BOX)).not.toEqual(project(particle, 1, BOX));
  });
});
