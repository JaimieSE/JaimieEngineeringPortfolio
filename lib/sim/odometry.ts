export type StepCheck =
  | { status: "invalid" }
  | { status: "accepted" | "rejected"; bound: number };

/** Plausibility test d <= vMax * dt, in m/s, s and m. */
export function checkStep(vMax: number, dt: number, displacement: number): StepCheck {
  if (![vMax, dt, displacement].every((n) => Number.isFinite(n) && n >= 0)) return { status: "invalid" };
  const bound = vMax * dt;
  if (!Number.isFinite(bound)) return { status: "invalid" };
  // Tolerance so that 3 * 0.1 compared with 0.3 counts as equal.
  return { status: displacement <= bound + 1e-9 ? "accepted" : "rejected", bound };
}
