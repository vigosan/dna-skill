import { describe, expect, it } from "vitest";
import { ASCII_RAMP, helixFrame } from "./helix";

const SIZE = { cols: 72, rows: 36 };

describe("helixFrame", () => {
  it("renders the same frame for the same seed and angle so server and client agree", () => {
    expect(helixFrame("dna", { ...SIZE, angle: 0.4 })).toEqual(helixFrame("dna", { ...SIZE, angle: 0.4 }));
  });

  it("changes as the helix rotates so animation is just a new angle", () => {
    expect(helixFrame("dna", { ...SIZE, angle: 0 })).not.toEqual(helixFrame("dna", { ...SIZE, angle: 0.8 }));
  });

  it("differs between seeds so each profile can get its own strand", () => {
    expect(helixFrame("octocat", { ...SIZE, angle: 0 })).not.toEqual(helixFrame("torvalds", { ...SIZE, angle: 0 }));
  });

  it("fills exactly the requested grid with ramp characters", () => {
    const frame = helixFrame("dna", { ...SIZE, angle: 0 });
    const allowed = new Set(ASCII_RAMP);
    expect(frame).toHaveLength(SIZE.rows);
    frame.forEach((row) => {
      expect(row).toHaveLength(SIZE.cols);
      row.split("").forEach((char) => expect(allowed.has(char)).toBe(true));
    });
  });

  it("runs diagonally, leaving the top-left and bottom-right corners empty", () => {
    const frame = helixFrame("dna", { ...SIZE, angle: 0 });
    expect(frame.slice(0, 6).map((row) => row.slice(0, 12)).join("").trim()).toBe("");
    expect(frame.slice(-6).map((row) => row.slice(-12)).join("").trim()).toBe("");
  });

  it("shades by depth so the twist reads as 3D", () => {
    const glyphs = new Set(helixFrame("dna", { ...SIZE, angle: 0 }).join(""));
    expect(["@", "%", "#"].some((g) => glyphs.has(g))).toBe(true);
    expect([".", ":"].some((g) => glyphs.has(g))).toBe(true);
  });
});
