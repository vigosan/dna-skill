import { describe, expect, it } from "vitest";
import { repel, settle, type Body } from "./physics";

const FRAME = 1 / 60;

function run(body: Body, seconds: number, onFrame?: (body: Body) => void) {
  for (let t = 0; t < seconds; t += FRAME) {
    body = settle(body, FRAME, { x: 0, y: 0 });
    onFrame?.(body);
  }
  return body;
}

describe("settle", () => {
  it("brings a scattered particle back home within about a second and a half", () => {
    const body = run({ x: 120, y: -80, vx: 0, vy: 0 }, 1.5);
    expect(Math.hypot(body.x, body.y)).toBeLessThan(1);
  });

  it("never overshoots home, so the return feels calm instead of springy", () => {
    run({ x: 120, y: 0, vx: 0, vy: 0 }, 3, (body) => expect(body.x).toBeGreaterThanOrEqual(-0.01));
  });

  it("keeps a particle's momentum through a push instead of teleporting it", () => {
    const pushed = settle({ x: 0, y: 0, vx: 0, vy: 0 }, FRAME, { x: 3000, y: 0 });
    expect(pushed.vx).toBeGreaterThan(0);
    expect(pushed.x).toBeLessThan(5);
  });
});

describe("repel", () => {
  it("pushes particles under the cursor away from it", () => {
    const force = repel({ x: 10, y: 0 }, { x: 0, y: 0 }, 100);
    expect(force.x).toBeGreaterThan(0);
    expect(Math.abs(force.y)).toBeLessThan(1e-9);
  });

  it("pushes harder the closer the particle is, so the cursor carves a soft hole", () => {
    const near = repel({ x: 10, y: 0 }, { x: 0, y: 0 }, 100);
    const far = repel({ x: 80, y: 0 }, { x: 0, y: 0 }, 100);
    expect(near.x).toBeGreaterThan(far.x);
  });

  it("leaves particles outside the radius untouched", () => {
    expect(repel({ x: 150, y: 0 }, { x: 0, y: 0 }, 100)).toEqual({ x: 0, y: 0 });
  });
});
