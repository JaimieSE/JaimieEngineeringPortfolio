import { describe, expect, it } from "vitest";
import { CARRIER_HZ, clampFrequency, gates, vfRatio } from "@/lib/sim/inverter";

describe("inverter maths", () => {
  it("clamps the fundamental to 10-60 Hz", () => {
    expect([5, 10, 45, 60, 90, NaN].map(clampFrequency)).toEqual([10, 10, 45, 60, 60, 10]);
  });
  it("keeps normalised V/f linear", () => {
    expect(vfRatio(60)).toBe(1);
    expect(vfRatio(30)).toBe(0.5);
  });
  it("never overlaps the gates and leaves a dead gap", () => {
    for (const hz of [10, 35, 60]) {
      let off = 0, high = 0, low = 0;
      const n = 20000;
      for (let i = 0; i < n; i++) {
        const g = gates(i / n / hz, hz);
        expect(g.high && g.low).toBe(false);
        if (g.high) high++;
        else if (g.low) low++;
        else off++;
      }
      expect(high).toBeGreaterThan(0);
      expect(low).toBeGreaterThan(0);
      // Two edges per carrier period, each 5% of that period.
      expect(off / n).toBeGreaterThan(0.05);
      expect(off / n).toBeLessThanOrEqual(0.1 + CARRIER_HZ / n);
    }
  });
});
