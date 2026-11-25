import { describe, expect, it } from "vitest";
import { ASCII_RAMP, asciiFingerprint } from "./ascii";

const SIZE = { cols: 72, rows: 36 };

describe("asciiFingerprint", () => {
  it("renders the same art for the same seed so a DNA version always looks the same", () => {
    expect(asciiFingerprint("octocat@1.0", SIZE)).toEqual(asciiFingerprint("octocat@1.0", SIZE));
  });

  it("renders different art for different developers", () => {
    expect(asciiFingerprint("octocat@1.0", SIZE)).not.toEqual(asciiFingerprint("torvalds@1.0", SIZE));
  });

  it("fills exactly the requested grid so it can be laid out in monospace", () => {
    const art = asciiFingerprint("grid", SIZE);
    expect(art).toHaveLength(SIZE.rows);
    art.forEach((row) => expect(row).toHaveLength(SIZE.cols));
  });

  it("uses only density ramp characters so it renders the same in any monospace font", () => {
    const allowed = new Set(ASCII_RAMP);
    asciiFingerprint("ramp", SIZE).join("").split("").forEach((char) => expect(allowed.has(char)).toBe(true));
  });

  it("leaves empty margins so the mark sits cleanly on any background", () => {
    const art = asciiFingerprint("margins", SIZE);
    for (const [row, col] of [[0, 0], [0, SIZE.cols - 1], [SIZE.rows - 1, 0], [SIZE.rows - 1, SIZE.cols - 1]]) {
      expect(art[row][col]).toBe(" ");
    }
  });

  it("draws visible bands across the body of the mark, not a uniform blob", () => {
    const middleRow = asciiFingerprint("bands", SIZE)[SIZE.rows / 2];
    const distinct = new Set(middleRow.trim().split(""));
    expect(distinct.size).toBeGreaterThanOrEqual(5);
  });
});
