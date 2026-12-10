export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const wrapIndex = (i, n) => ((i % n) + n) % n;
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** 0..1 progress of `y` through the range [top, top + span]. */
export function progressWithin(y, top, span) {
  if (span <= 0) return y >= top ? 1 : 0;
  return clamp((y - top) / span, 0, 1);
}

/** The table is rotated by -index * step; find the seat closest to the front. */
export function nearestIndexForAngle(angleDeg, count) {
  const step = 360 / count;
  return wrapIndex(Math.round(-angleDeg / step), count);
}

/** Map an angle change to (-180, 180], so a drag across the atan2 seam turns the short way. */
export function wrapDegrees(deg) {
  const d = ((deg % 360) + 360) % 360;
  return d > 180 ? d - 360 : d;
}

const FRAME_MS = 16;

/** Degrees per 60 fps frame for a drag step of `deltaDeg` over `dtMs`, capped at ±max. */
export function spinVelocity(deltaDeg, dtMs, max) {
  const perFrame = (deltaDeg * FRAME_MS) / Math.max(dtMs, FRAME_MS);
  return clamp(perFrame, -max, max);
}

export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
