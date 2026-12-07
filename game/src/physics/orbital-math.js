/**
 * Pure vector distance, clamping, and angle helpers for orbital and rover math.
 */

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function distance2D(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

export function normalize2D(dx, dy) {
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len, len };
}
