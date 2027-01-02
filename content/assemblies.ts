import type { Assembly } from "@/lib/assembly";

/**
 * 3D models for the assembly inspector, by project slug. Empty until a real CAD export has been approved for publication.
 * To add one: export the assembly as GLB (metres, Y up, one named node per component), save it as
 * public/models/<slug>/assembly.glb, and add an entry with kind "actual" and model "/models/<slug>/assembly.glb".
 * `node` is the name in the GLB. Use only documented facts for `text` and `owner`.
 */
export const assemblies: Partial<Record<string, Assembly>> = {};
