import { expect, test } from "vitest";
import { arena, at, removeSmallBlobs, route, withSpeckle } from "@/lib/sim/occupancy";

const clean = arena();
const noisy = withSpeckle(clean);

test("the clean arena has a route and speckle blocks it", () => {
  expect(route(clean)).not.toBeNull();
  expect(route(noisy)).toBeNull();
});

test("filtering keeps every wall and reopens a route", () => {
  const { grid, blobs, removed } = removeSmallBlobs(noisy, 8);
  clean.forEach((wall, i) => wall && expect(grid[i]).toBe(1));
  expect(removed).toBeGreaterThan(0);
  expect(removed).toBeLessThan(blobs);
  expect(route(grid)).not.toBeNull();
});

test("blob size threshold is inclusive", () => {
  const grid = new Uint8Array(clean.length);
  grid[at(5, 5)] = grid[at(6, 5)] = 1;
  expect(removeSmallBlobs(grid, 2).removed).toBe(0);
  expect(removeSmallBlobs(grid, 3).removed).toBe(1);
});

test("speckle is deterministic", () => {
  expect(withSpeckle(clean)).toEqual(noisy);
});
