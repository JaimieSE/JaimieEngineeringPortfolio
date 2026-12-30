import { describe, expect, it } from "vitest";
import { checkStep } from "@/lib/sim/odometry";

describe("checkStep", () => {
  it("accepts within and exactly on the bound, despite float rounding", () => {
    expect(checkStep(2, 1, 1).status).toBe("accepted");
    expect(checkStep(2, 1, 2).status).toBe("accepted");
    expect(checkStep(3, 0.1, 0.3).status).toBe("accepted");
  });
  it("rejects above the bound, including the 14.8 m jump", () => {
    expect(checkStep(2, 1, 2.01).status).toBe("rejected");
    expect(checkStep(1.5, 0.1, 14.8).status).toBe("rejected");
  });
  it("handles zero", () => {
    expect(checkStep(0, 1, 0).status).toBe("accepted");
    expect(checkStep(1, 0, 0.1).status).toBe("rejected");
  });
  it("reports invalid input", () => {
    for (const bad of [-1, NaN, Infinity]) {
      expect(checkStep(bad, 1, 1).status).toBe("invalid");
      expect(checkStep(1, bad, 1).status).toBe("invalid");
      expect(checkStep(1, 1, bad).status).toBe("invalid");
    }
    expect(checkStep(1e200, 1e200, 1).status).toBe("invalid");
  });
});
