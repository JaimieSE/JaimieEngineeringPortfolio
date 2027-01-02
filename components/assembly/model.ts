import { Box3, type BufferGeometry, EdgesGeometry, LineBasicMaterial, LineSegments, Mesh, type MeshStandardMaterial, type Object3D, Vector3 } from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { type Assembly, explodeOffset } from "@/lib/assembly";

interface ModelPart {
  object: Object3D;
  /** Assembled position. */
  home: Vector3;
  /** Movement at full explosion. */
  offset: Vector3;
  /** Assembled bounds. */
  box: Box3;
  /** With the surface and emissive colours from the file. */
  surfaces: { mesh: Mesh<BufferGeometry, MeshStandardMaterial>; color: number; glow: number; edges: LineBasicMaterial }[];
}

export interface Model {
  root: Object3D;
  parts: Map<string, ModelPart>;
  center: Vector3;
  /** Distance from the centre that holds every component at any explosion. */
  reach: number;
  dispose: () => void;
}

export async function loadModel({ model, parts }: Assembly): Promise<Model> {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  // A bundled file already has the base path.
  const url = model.startsWith(`${base}/`) ? model : `${base}${model}`;
  const { scene: root } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  root.updateMatrixWorld(true);

  // The loader changes names such as "cap.1" and keeps the original in userData.
  const named = new Map<string, Object3D>();
  root.traverse((o) => { if (o.userData.name) named.set(o.userData.name, o); });
  // Side by side under the root, each component can move and hide without taking its children along.
  for (const { node } of parts) {
    const object = named.get(node);
    if (!object) throw new Error(`${url} has no node "${node}"`);
    root.attach(object);
  }

  const center = new Box3().setFromObject(root).getCenter(new Vector3());
  const size = new Vector3();
  let reach = 0;
  const map = new Map<string, ModelPart>();
  for (const { node } of parts) {
    const object = named.get(node)!;
    const box = new Box3().setFromObject(object);
    const offset = new Vector3(...explodeOffset(parts, node));
    const middle = box.getCenter(new Vector3());
    const radius = box.getSize(size).length() / 2;
    reach = Math.max(reach, middle.distanceTo(center) + radius, middle.add(offset).distanceTo(center) + radius);
    const meshes: Mesh<BufferGeometry, MeshStandardMaterial>[] = [];
    object.traverse((o) => { if (o instanceof Mesh) meshes.push(o); });
    map.set(node, {
      object, box, offset,
      home: object.position.clone(),
      surfaces: meshes.map((mesh) => {
        mesh.userData.part = node;
        mesh.castShadow = mesh.receiveShadow = true;
        // One material per mesh, so that components can be highlighted alone.
        const material = mesh.material = mesh.material.clone();
        // Pushed back a little so the edge lines are not buried in the surface.
        material.polygonOffset = true;
        material.polygonOffsetFactor = material.polygonOffsetUnits = 1;
        const edges = new LineSegments(new EdgesGeometry(mesh.geometry, 30), new LineBasicMaterial({ transparent: true }));
        edges.raycast = () => {};
        mesh.add(edges);
        return { mesh, color: material.color.getHex(), glow: material.emissive?.getHex() ?? 0, edges: edges.material };
      }),
    });
  }
  // Everything shown must be listed, so that nothing appears without a name and an owner.
  root.traverse((o) => { if (o instanceof Mesh && !o.userData.part) throw new Error(`${url} has geometry outside the listed nodes: "${o.userData.name ?? o.name}"`); });

  return {
    root, parts: map, center, reach,
    dispose() {
      root.traverse((o) => {
        if (!(o instanceof Mesh || o instanceof LineSegments)) return;
        (o.geometry as BufferGeometry).dispose();
        for (const value of Object.values(o.material as MeshStandardMaterial)) if (value?.isTexture) value.dispose();
        (o.material as MeshStandardMaterial).dispose();
      });
    },
  };
}
