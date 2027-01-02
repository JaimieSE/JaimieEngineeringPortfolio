import type { Ownership } from "./types";

export interface AssemblyPart {
  /** Name of the node in the GLB. It may hold several meshes. */
  node: string;
  name: string;
  /** Node name of the parent in the component tree, if any. */
  parent?: string;
  owner: Ownership;
  /** Documented facts only: no dimension or material that is not in a source. */
  text?: string;
  /** Direction and relative distance when exploded, in model axes. Metres at full explosion. */
  explode: [number, number, number];
}

/** One model for the inspector. A project gets a viewer by adding one of these, not by writing a new component. */
export interface Assembly {
  id: string;
  title: string;
  subtitle: string;
  /** "test" is generic geometry for developing the viewer and may appear only on lab pages. */
  kind: "actual" | "test";
  /** GLB under the site base path, or an absolute URL from a bundler import. Metres, Y up. */
  model: string;
  notice: string;
  parts: AssemblyPart[];
}
