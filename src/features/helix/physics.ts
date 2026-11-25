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

const RESPONSE_SECONDS = 1.2;
const DAMPING_RATIO = 1;
const STIFFNESS = (2 * Math.PI / RESPONSE_SECONDS) ** 2;
const DAMPING = (4 * Math.PI * DAMPING_RATIO) / RESPONSE_SECONDS;
const BRUSH_GAIN = 14;
const OUTWARD_SHARE = 0.35;

export function settle(body: Body, dt: number, force: Vector): Body {
  const vx = body.vx + (force.x - STIFFNESS * body.x - DAMPING * body.vx) * dt;
  const vy = body.vy + (force.y - STIFFNESS * body.y - DAMPING * body.vy) * dt;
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
