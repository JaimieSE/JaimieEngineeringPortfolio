export const MIN_HZ = 10;
export const MAX_HZ = 60;
/** Illustrative only; the project's switching frequency is not documented here. */
export const CARRIER_HZ = 300;
export const DEAD_TIME_S = 0.05 / CARRIER_HZ;

export function clampFrequency(hz: number): number {
  return Number.isFinite(hz) ? Math.min(MAX_HZ, Math.max(MIN_HZ, hz)) : MIN_HZ;
}

/** Conceptual normalised voltage, proportional to frequency and equal to 1 at 60 Hz. */
export function vfRatio(hz: number): number {
  return clampFrequency(hz) / MAX_HZ;
}

export function reference(t: number, hz: number): number {
  return vfRatio(hz) * Math.sin(2 * Math.PI * clampFrequency(hz) * t);
}

/** Triangle wave between -1 and 1. */
export function carrier(t: number): number {
  const phase = t * CARRIER_HZ - Math.floor(t * CARRIER_HZ);
  return 1 - 4 * Math.abs(phase - 0.5);
}

/** Complementary gates with delayed turn-on, so both are off for the dead time after each edge. */
export function gates(t: number, hz: number) {
  const above = (at: number) => reference(at, hz) > carrier(at);
  const now = above(t);
  const before = above(t - DEAD_TIME_S);
  return { high: now && before, low: !now && !before };
}
