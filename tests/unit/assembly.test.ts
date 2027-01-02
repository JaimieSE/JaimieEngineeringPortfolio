import { Box3, Vector3 } from "three";
import { expect, test } from "vitest";
import { axes, fitView, orientations } from "@/components/assembly/camera";
import { assemblies } from "@/content/assemblies";
import { type AssemblyPart, branch, explodeOffset, isIsolated, isolate, toggleHidden } from "@/lib/assembly";

const part = (node: string, parent?: string, explode: [number, number, number] = [0, 0, 0]): AssemblyPart => ({ node, name: node, parent, owner: "external", explode });
const parts = [part("base"), part("body", undefined, [0, 1, 0]), part("lid", "body", [0, 2, 0]), part("bolt", "lid", [1, 0, 0])];

test("a branch holds a component and everything below it", () => {
  expect(branch(parts, "body")).toEqual(["body", "lid", "bolt"]);
  expect(branch(parts, "bolt")).toEqual(["bolt"]);
});

test("hiding takes the children along, and a child can be shown again alone", () => {
  const hidden = toggleHidden(parts, new Set(), "body");
  expect([...hidden]).toEqual(["body", "lid", "bolt"]);
  expect([...toggleHidden(parts, hidden, "bolt")]).toEqual(["body", "lid"]);
  expect(toggleHidden(parts, hidden, "body").size).toBe(0);
});

test("isolating leaves one branch visible", () => {
  const hidden = isolate(parts, "lid");
  expect([...hidden]).toEqual(["base", "body"]);
  expect(isIsolated(parts, hidden, "lid")).toBe(true);
  expect(isIsolated(parts, hidden, "base")).toBe(false);
  expect(isIsolated(parts, new Set(), "lid")).toBe(false);
});

test("a component explodes with its parents", () => {
  expect(explodeOffset(parts, "bolt")).toEqual([1, 3, 0]);
  expect(explodeOffset(parts, "base")).toEqual([0, 0, 0]);
});

test("the fitted view centres the model and fills the tighter side", () => {
  const box = new Box3(new Vector3(1, 0, -1), new Vector3(5, 2, 1));
  const front = fitView([box], orientations.front, 400, 400, 0.8);
  expect(front.target.distanceTo(new Vector3(3, 1, 0))).toBeLessThan(1e-9);
  expect(front.zoom).toBeCloseTo(80);
  // From the side the box is 2 wide and 2 high.
  expect(fitView([box], orientations.side, 400, 200, 0.8).zoom).toBeCloseTo(80);
});

test("standard views look along the model axes", () => {
  const out = (name: keyof typeof orientations) => axes(orientations[name].azimuth, orientations[name].polar).out.toArray().map((v) => Math.round(v * 1000) / 1000 + 0);
  expect(out("front")).toEqual([0, 0, 1]);
  expect(out("side")).toEqual([1, 0, 0]);
  expect(out("top")).toEqual([0, 1, 0]);
  expect(out("iso")).toEqual([0.577, 0.577, 0.577]);
});

test("published assemblies are actual models with a consistent tree", () => {
  for (const assembly of Object.values(assemblies)) {
    const nodes = assembly!.parts.map((p) => p.node);
    expect(assembly!.kind).toBe("actual");
    expect(new Set(nodes).size).toBe(nodes.length);
    const roots = assembly!.parts.filter((p) => !p.parent).map((p) => p.node);
    expect(roots.flatMap((n) => branch(assembly!.parts, n)).sort()).toEqual([...nodes].sort());
  }
});
