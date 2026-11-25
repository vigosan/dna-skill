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

const RESPONSE_SECONDS = 0.9;
const DAMPING_RATIO = 1;
const STIFFNESS = (2 * Math.PI / RESPONSE_SECONDS) ** 2;
const DAMPING = (4 * Math.PI * DAMPING_RATIO) / RESPONSE_SECONDS;
const REPEL_STRENGTH = 9000;

export function settle(body: Body, dt: number, force: Vector): Body {
  const vx = body.vx + (force.x - STIFFNESS * body.x - DAMPING * body.vx) * dt;
  const vy = body.vy + (force.y - STIFFNESS * body.y - DAMPING * body.vy) * dt;
  return { x: body.x + vx * dt, y: body.y + vy * dt, vx, vy };
}

export function repel(position: Vector, pointer: Vector, radius: number): Vector {
  const dx = position.x - pointer.x;
  const dy = position.y - pointer.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= radius) return { x: 0, y: 0 };
  const falloff = (1 - distance / radius) ** 2 * REPEL_STRENGTH;
  if (distance === 0) return { x: 0, y: -falloff };
  return { x: (dx / distance) * falloff, y: (dy / distance) * falloff };
}
