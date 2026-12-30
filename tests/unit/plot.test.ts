import { expect, test } from "vitest";
import { ticks } from "@/components/simulations/plot";

test("axis ticks are round numbers that stay within the range", () => {
  expect(ticks(1.5, 3)).toEqual([0, 0.5, 1, 1.5]);
  expect(ticks(14.8, 3)).toEqual([0, 5, 10]);
  expect(ticks(0.15, 3)).toEqual([0, 0.05, 0.1, 0.15]);
});
