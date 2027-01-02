// Writes test-assembly.glb: a generic bearing block for developing the 3D viewer. Run: node tests/fixtures/make-test-assembly.mjs
import { writeFile } from "node:fs/promises";
import { CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Path, Scene, Shape } from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeVertices, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// The exporter reads its own blobs with this browser class.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) { this.result = await blob.arrayBuffer(); this.onloadend(); }
};

const paint = new MeshStandardMaterial({ name: "paint", color: "#5f7480", metalness: 0.25, roughness: 0.5 });
const plate = new MeshStandardMaterial({ name: "plate", color: "#3c444a", metalness: 0.5, roughness: 0.5 });
const steel = new MeshStandardMaterial({ name: "steel", color: "#c4c9cc", metalness: 0.9, roughness: 0.28 });
const bronze = new MeshStandardMaterial({ name: "bronze", color: "#b98a4e", metalness: 0.8, roughness: 0.35 });

const part = (name, ...children) => Object.assign(new Group(), { name }).add(...children);
const mesh = (geometry, material, x = 0, y = 0, z = 0) => {
  const m = new Mesh(mergeVertices(toCreasedNormals(geometry, 0.5)), material);
  m.position.set(x, y, z);
  return m;
};
/** Extrudes along Z, centred, with a small chamfer. */
const extrude = (shape, depth, bevel = 0.0012) => new ExtrudeGeometry(shape, {
  depth: depth - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 48,
}).translate(0, 0, bevel - depth / 2);
const hole = (x, y, r) => new Path().absarc(x, y, r, 0, Math.PI * 2, true);
const slab = (w, h, r) => new Shape().moveTo(-w / 2 + r, -h / 2).lineTo(w / 2 - r, -h / 2).absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0)
  .lineTo(w / 2, h / 2 - r).absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2).lineTo(-w / 2 + r, h / 2).absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI)
  .lineTo(-w / 2, -h / 2 + r).absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
const bolt = (x, y, z, length) => [
  mesh(new CylinderGeometry(0.0075, 0.0075, 0.0016, 40), steel, x, y + 0.0008, z),
  mesh(new CylinderGeometry(0.0062, 0.0062, 0.005, 6), steel, x, y + 0.0041, z),
  mesh(new CylinderGeometry(0.0034, 0.0034, length, 24), steel, x, y - length / 2, z),
];

const AXIS = 0.062;
const BORE = 0.026;

const plateShape = slab(0.2, 0.09, 0.008);
for (const x of [-0.083, 0.083]) for (const z of [-0.028, 0.028]) plateShape.holes.push(hole(x, z, 0.0042));
const base = part("base", mesh(extrude(plateShape, 0.012).rotateX(-Math.PI / 2), plate, 0, 0.006, 0));

// Lower half: a foot that rises to the split line, with a half-round seat.
const lower = new Shape().moveTo(-0.068, 0.012).lineTo(0.068, 0.012).lineTo(0.068, 0.02).lineTo(0.058, 0.026).lineTo(0.058, AXIS).lineTo(BORE, AXIS)
  .absarc(0, AXIS, BORE, 0, Math.PI, true).lineTo(-0.058, AXIS).lineTo(-0.058, 0.026).lineTo(-0.068, 0.02);
const housing = part("housing", mesh(extrude(lower, 0.05), paint));

const upper = new Shape().moveTo(0.058, AXIS).lineTo(0.058, AXIS + 0.014).lineTo(0.0378, AXIS + 0.014)
  .absarc(0, AXIS, 0.0403, 0.354, Math.PI - 0.354).lineTo(-0.058, AXIS + 0.014).lineTo(-0.058, AXIS).lineTo(-BORE, AXIS).absarc(0, AXIS, BORE, Math.PI, 0, true);
const cap = part("cap.upper", mesh(extrude(upper, 0.05), paint));

const ring = new Shape().absarc(0, 0, BORE, 0, Math.PI * 2);
ring.holes.push(hole(0, 0, 0.018));
const bearing = part("bearing", mesh(extrude(ring, 0.056, 0.001), bronze, 0, AXIS, 0));
housing.add(bearing);

const round = (r, length, z) => mesh(extrude(new Shape().absarc(0, 0, r, 0, Math.PI * 2), length, 0.0012), steel, 0, AXIS, z);
const shaft = part("shaft", round(0.018, 0.13, 0), round(0.013, 0.03, 0.08));

const capBolts = part("bolts cap", ...[-0.048, 0.048].flatMap((x) => bolt(x, AXIS + 0.014, 0, 0.03)));
const baseBolts = part("bolts base", ...[-0.083, 0.083].flatMap((x) => [-0.028, 0.028].flatMap((z) => bolt(x, 0.012, z, 0.018))));

const glb = await new GLTFExporter().parseAsync(new Scene().add(base, housing, shaft, cap, capBolts, baseBolts), { binary: true });
await writeFile(new URL("test-assembly.glb", import.meta.url), Buffer.from(glb));
