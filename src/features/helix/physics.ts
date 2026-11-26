export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Vector {
  x: number;
  y: number;
}

export interface Spring {
  response: number;
  damping: number;
}

export const CALM: Spring = { response: 1.2, damping: 1 };
export const LOOSE: Spring = { response: 4, damping: 1 };
export const SNAP: Spring = { response: 0.7, damping: 0.8 };

export const BREAK_SPEED = 1400;
const BREAK_HOLD_SECONDS = 0.35;
const ZIP_SECONDS = 1.1;
const BRUSH_GAIN = 14;
const OUTWARD_SHARE = 0.35;

export function settle(body: Body, dt: number, force: Vector, { response, damping }: Spring = CALM): Body {
  const stiffness = (2 * Math.PI / response) ** 2;
  const friction = (4 * Math.PI * damping) / response;
  const vx = body.vx + (force.x - stiffness * body.x - friction * body.vx) * dt;
  const vy = body.vy + (force.y - stiffness * body.y - friction * body.vy) * dt;
  return { x: body.x + vx * dt, y: body.y + vy * dt, vx, vy };
}

export function brush(position: Vector, pointer: Vector, velocity: Vector, radius: number): Vector {
  const dx = position.x - pointer.x;
  const dy = position.y - pointer.y;
  const distance = Math.hypot(dx, dy);
  const speed = Math.hypot(velocity.x, velocity.y);
  if (distance >= radius || speed === 0) return { x: 0, y: 0 };
  const falloff = (1 - distance / radius) ** 2 * BRUSH_GAIN;
  const outward = distance === 0 ? { x: 0, y: 0 } : { x: dx / distance, y: dy / distance };
  return {
    x: falloff * (velocity.x + outward.x * speed * OUTWARD_SHARE),
    y: falloff * (velocity.y + outward.y * speed * OUTWARD_SHARE),
  };
}

export function breakHold(s: number, pointerSpeed: number): number | null {
  if (pointerSpeed < BREAK_SPEED) return null;
  return BREAK_HOLD_SECONDS + (s + 0.5) * ZIP_SECONDS;
}
