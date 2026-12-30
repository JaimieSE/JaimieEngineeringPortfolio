export interface Point {
  x: number;
  y: number;
}

/** Straight-line cable lengths from anchors at (0, 0) and (width, 0); the target is kept on the square wall. */
export function cableLengths({ x, y }: Point, width = 1) {
  const clamp = (n: number) => Math.min(width, Math.max(0, n));
  return {
    left: Math.hypot(clamp(x), clamp(y)),
    right: Math.hypot(width - clamp(x), clamp(y)),
  };
}

export function between(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
