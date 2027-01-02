import type { Ownership } from "./types";

export interface AssemblyPart {
  /** Name of the node in the GLB, as written in the CAD export. It may hold several meshes. */
  node: string;
  name: string;
  /** Node name of the parent in the component tree, if any. */
  parent?: string;
  owner: Ownership;
  /** Documented facts only: no dimension or material that is not in a source. */
  text?: string;
  /** Direction and relative distance when exploded, in model axes. Metres at full explosion. Added to that of the parent. */
  explode: [number, number, number];
}

/** One model for the inspector. A project gets a viewer by adding one of these, not by writing a new component. */
export interface Assembly {
  id: string;
  title: string;
  subtitle: string;
  /** "test" is generic geometry for developing the viewer and may appear only on lab pages. */
  kind: "actual" | "test";
  /** Path of the GLB in public/, such as "/models/dallegs/assembly.glb", or the path the bundler gives it. Metres, Y up. */
  model: string;
  notice: string;
  parts: AssemblyPart[];
}

/** A component and everything below it in the tree. */
export function branch(parts: AssemblyPart[], node: string): string[] {
  return [node, ...parts.filter((p) => p.parent === node).flatMap((p) => branch(parts, p.node))];
}

/** Hides or shows a component together with everything below it. */
export function toggleHidden(parts: AssemblyPart[], hidden: ReadonlySet<string>, node: string): Set<string> {
  const next = new Set(hidden);
  for (const n of branch(parts, node)) {
    if (hidden.has(node)) next.delete(n);
    else next.add(n);
  }
  return next;
}

/** What to hide so that only this component, with everything below it, is left. */
export function isolate(parts: AssemblyPart[], node: string): Set<string> {
  const keep = branch(parts, node);
  return new Set(parts.map((p) => p.node).filter((n) => !keep.includes(n)));
}

export function isIsolated(parts: AssemblyPart[], hidden: ReadonlySet<string>, node: string): boolean {
  const others = isolate(parts, node);
  return others.size > 0 && others.size === hidden.size && [...others].every((n) => hidden.has(n));
}

/** Full explosion offset: a component also moves with its parents. */
export function explodeOffset(parts: AssemblyPart[], node: string): [number, number, number] {
  const offset: [number, number, number] = [0, 0, 0];
  for (let p = parts.find((x) => x.node === node); p; p = parts.find((x) => x.node === p!.parent)) p.explode.forEach((v, i) => { offset[i] += v; });
  return offset;
}
