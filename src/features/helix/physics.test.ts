import { describe, expect, it } from "vitest";
import { BREAK_SPEED, LOOSE, SNAP, breakHold, brush, settle, type Body, type Spring } from "./physics";

const FRAME = 1 / 60;
const STILL = { x: 0, y: 0 };

function run(body: Body, seconds: number, onFrame?: (body: Body) => void, spring?: Spring) {
  for (let t = 0; t < seconds; t += FRAME) {
    body = settle(body, FRAME, { x: 0, y: 0 }, spring);
    onFrame?.(body);
  }
  return body;
}

describe("settle", () => {
  it("brings a scattered particle back home slowly, within about two seconds", () => {
    const body = run({ x: 120, y: -80, vx: 0, vy: 0 }, 2);
    expect(Math.hypot(body.x, body.y)).toBeLessThan(1);
  });

  it("is still on its way back after half a second, so the return reads as unhurried", () => {
    const body = run({ x: 120, y: 0, vx: 0, vy: 0 }, 0.5);
    expect(body.x).toBeGreaterThan(20);
  });

  it("never overshoots home, so the return feels calm instead of springy", () => {
    run({ x: 120, y: 0, vx: 0, vy: 0 }, 3, (body) => expect(body.x).toBeGreaterThanOrEqual(-0.01));
  });
});

describe("brush", () => {
  it("does nothing when the cursor rests, so the helix heals even under a still pointer", () => {
    expect(brush({ x: 5, y: 0 }, STILL, STILL, 80)).toEqual({ x: 0, y: 0 });
  });

  it("throws particles along the cursor's motion, like brushing sand", () => {
    const force = brush({ x: 0, y: 5 }, STILL, { x: 800, y: 0 }, 80);
    expect(force.x).toBeGreaterThan(0);
  });

  it("throws harder when the cursor moves faster", () => {
    const slow = brush({ x: 10, y: 0 }, STILL, { x: 200, y: 0 }, 80);
    const fast = brush({ x: 10, y: 0 }, STILL, { x: 1200, y: 0 }, 80);
    expect(Math.hypot(fast.x, fast.y)).toBeGreaterThan(Math.hypot(slow.x, slow.y));
  });

  it("leaves particles outside the radius untouched", () => {
    expect(brush({ x: 150, y: 0 }, STILL, { x: 800, y: 0 }, 80)).toEqual({ x: 0, y: 0 });
  });
});

describe("breaking the helix", () => {
  it("only breaks under a fast swipe, so a slow cursor still just brushes", () => {
    expect(breakHold(0, BREAK_SPEED * 0.5)).toBeNull();
    expect(breakHold(0, BREAK_SPEED * 1.5)).not.toBeNull();
  });

  it("re-zips from one end to the other, like DNA closing after replication", () => {
    const fast = BREAK_SPEED * 2;
    expect(breakHold(-0.5, fast)!).toBeLessThan(breakHold(0, fast)!);
    expect(breakHold(0, fast)!).toBeLessThan(breakHold(0.5, fast)!);
  });

  it("keeps broken pieces loose for a moment instead of snapping back at once", () => {
    const loose = run({ x: 120, y: 0, vx: 0, vy: 0 }, 0.6, undefined, LOOSE);
    const calm = run({ x: 120, y: 0, vx: 0, vy: 0 }, 0.6);
    expect(loose.x).toBeGreaterThan(calm.x * 2);
  });

  it("snaps a broken piece home faster than the calm return, with only a small overshoot because it was thrown", () => {
    let lowest = 0;
    const body = run({ x: 120, y: 0, vx: 0, vy: 0 }, 1.5, (b) => (lowest = Math.min(lowest, b.x)), SNAP);
    expect(Math.abs(body.x)).toBeLessThan(2);
    expect(lowest).toBeLessThan(0);
    expect(lowest).toBeGreaterThan(-15);
  });
});
