import { describe, expect, it } from "vitest";
import { between, cableLengths } from "@/lib/sim/winch";

describe("cableLengths", () => {
  it("matches the corners", () => {
    expect(cableLengths({ x: 0, y: 0 })).toEqual({ left: 0, right: 1 });
    expect(cableLengths({ x: 1, y: 0 })).toEqual({ left: 1, right: 0 });
    expect(cableLengths({ x: 0, y: 1 }).left).toBe(1);
    expect(cableLengths({ x: 1, y: 1 }).left).toBeCloseTo(Math.SQRT2);
  });
  it("is mirror symmetric", () => {
    const a = cableLengths({ x: 0.2, y: 0.7 });
    const b = cableLengths({ x: 0.8, y: 0.7 });
    expect(a.left).toBeCloseTo(b.right);
    expect(a.right).toBeCloseTo(b.left);
  });
  it("keeps the target on the wall", () => {
    expect(cableLengths({ x: -1, y: 2 })).toEqual(cableLengths({ x: 0, y: 1 }));
  });
  it("interpolates between points", () => {
    expect(between({ x: 0, y: 0 }, { x: 1, y: 0.5 }, 0.5)).toEqual({ x: 0.5, y: 0.25 });
  });
});
