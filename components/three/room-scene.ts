import {
  NeutralToneMapping, Box3, BoxGeometry, BufferGeometry, DirectionalLight, Group, LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial,
  OrthographicCamera, PCFShadowMap, PMREMGenerator, Raycaster, Scene, Spherical, Vector2, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { StationId } from "@/lib/types";

/** Where each station stands, and how tall it is. One model file per station, so any of them can be replaced alone. */
const layout: Record<StationId, { x: number; z: number; size: [number, number, number] }> = {
  automation: { x: -10.8, z: -5.4, size: [9.6, 4.8, 7.4] },
  motion: { x: -0.4, z: -5.4, size: [8.4, 6.4, 7] },
  electronics: { x: 9.8, z: -5.4, size: [8.4, 4.4, 7] },
  arena: { x: -8.6, z: 5, size: [12.4, 2.2, 8.4] },
  software: { x: 4.6, z: 5, size: [8.4, 4.3, 6.4] },
};
const ids = Object.keys(layout) as StationId[];
const HOME = { azimuth: 0.5, polar: 0.98 };
const MOVE_MS = 900;

const FLOOR = { x: 34, z: 22 };

function gridLines() {
  const points: Vector3[] = [];
  const line = (x0: number, z0: number, x1: number, z1: number) => points.push(new Vector3(x0, 0, z0), new Vector3(x1, 0, z1));
  for (let x = 2 - FLOOR.x / 2; x < FLOOR.x / 2; x += 2) line(x, -FLOOR.z / 2, x, FLOOR.z / 2);
  for (let z = 1 - FLOOR.z / 2; z < FLOOR.z / 2; z += 2) line(-FLOOR.x / 2, z, FLOOR.x / 2, z);
  return new BufferGeometry().setFromPoints(points);
}

export interface Room {
  select: (id: StationId | null) => void;
  turn: (radians: number) => void;
  zoom: (factor: number) => void;
  dispose: () => void;
}

interface Options {
  canvas: HTMLCanvasElement;
  base: string;
  reduced: boolean;
  onPick: (id: StationId | null) => void;
  /** Called on every drawn frame with the label position of each station, in pixels. */
  onFrame: (positions: Record<StationId, { x: number; y: number }>) => void;
  onLost: () => void;
}

export async function createRoom({ canvas, base, reduced, onPick, onFrame, onLost }: Options): Promise<Room> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // Nothing in the room moves, so the shadows are drawn once.
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  pmrem.dispose();
  const sun = new DirectionalLight("#fff4e6", 3);
  sun.position.set(-9, 24, 15);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 18, bottom: -18, near: 1, far: 60 });
  scene.add(sun);

  const floor = new Mesh(new BoxGeometry(FLOOR.x, 0.3, FLOOR.z), new MeshStandardMaterial({ color: "#20262b", roughness: 0.85 }));
  floor.position.y = -0.16;
  floor.receiveShadow = true;
  const grid = new LineSegments(gridLines(), new LineBasicMaterial({ color: "#343d43" }));
  scene.add(floor, grid);

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = !reduced;
  controls.minPolarAngle = 0.55;
  controls.maxPolarAngle = 1.3;
  controls.rotateSpeed = 0.7;
  // A vertical swipe still scrolls the page; a sideways one turns the room.
  canvas.style.touchAction = "pan-y";

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const trims = {} as Record<StationId, MeshStandardMaterial>;
  const hits: Mesh[] = [];
  try {
    await Promise.all(ids.map(async (id) => {
      const { x, z, size } = layout[id];
      const { scene: model } = await loader.loadAsync(`${base}/models/workbench/${id}.glb`);
      model.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.castShadow = o.receiveShadow = true;
        if (o.material.name === "trim") trims[id] = o.material;
      });
      const station = new Group().add(model);
      station.position.set(x, 0, z);
      const hit = new Mesh(new BoxGeometry(...size));
      hit.position.y = size[1] / 2;
      hit.visible = false;
      hit.name = id;
      hits.push(hit);
      scene.add(station.add(hit));
    }));
  } catch (error) {
    controls.dispose();
    environment.dispose();
    renderer.dispose();
    throw error;
  }
  scene.updateMatrixWorld(true);

  let selected: StationId | null = null;
  let hovered: StationId | null = null;
  let frame = 0;
  let width = 1;
  let height = 1;
  let move: { from: View; to: View; start: number } | null = null;
  interface View { target: Vector3; zoom: number; azimuth: number; polar: number }

  function viewOf(id: StationId | null): View {
    const box = new Box3();
    for (const hit of hits) if (!id || hit.name === id) box.expandByObject(hit);
    const target = box.getCenter(new Vector3());
    const probe = camera.clone();
    probe.position.setFromSpherical(new Spherical(60, HOME.polar, HOME.azimuth)).add(target);
    probe.lookAt(target);
    probe.updateMatrixWorld();
    const inverse = probe.matrixWorld.clone().invert();
    const reach = new Vector2();
    for (const hit of hits) {
      if (id && hit.name !== id) continue;
      const b = new Box3().setFromObject(hit);
      for (let i = 0; i < 8; i++) {
        const corner = new Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(inverse);
        reach.set(Math.max(reach.x, Math.abs(corner.x)), Math.max(reach.y, Math.abs(corner.y)));
      }
    }
    return { target, zoom: Math.min(width / height / reach.x, 1 / reach.y) * (id ? 0.86 : 0.97), ...HOME };
  }

  const current = (): View => ({ target: controls.target.clone(), zoom: camera.zoom, azimuth: controls.getAzimuthalAngle(), polar: controls.getPolarAngle() });

  function apply(v: View) {
    controls.target.copy(v.target);
    camera.position.setFromSpherical(new Spherical(60, v.polar, v.azimuth)).add(v.target);
    camera.zoom = v.zoom;
    camera.updateProjectionMatrix();
  }

  function go(to: View) {
    const from = current();
    // Turn the short way round.
    const azimuth = from.azimuth + Math.atan2(Math.sin(to.azimuth - from.azimuth), Math.cos(to.azimuth - from.azimuth));
    if (reduced) apply(to);
    else move = { from, to: { ...to, azimuth }, start: performance.now() };
    invalidate();
  }

  function paint() {
    for (const id of ids) {
      const on = id === selected || id === hovered;
      trims[id].color.set(on ? "#ff632b" : "#899397");
      trims[id].emissive.set(on ? "#ff4a10" : "#000000");
      trims[id].emissiveIntensity = id === selected ? 0.9 : 0.5;
    }
    invalidate();
  }

  const point = new Vector3();
  function draw(now: number) {
    frame = 0;
    if (move) {
      const t = Math.min(1, Math.max(0, (now - move.start) / MOVE_MS));
      const k = t * t * (3 - 2 * t);
      const { from, to } = move;
      const mix = (a: number, b: number) => a + (b - a) * k;
      apply({ target: from.target.clone().lerp(to.target, k), zoom: from.zoom * (to.zoom / from.zoom) ** k, azimuth: mix(from.azimuth, to.azimuth), polar: mix(from.polar, to.polar) });
      if (t === 1) move = null;
      else invalidate();
    }
    controls.update();
    renderer.render(scene, camera);
    const positions = {} as Record<StationId, { x: number; y: number }>;
    for (const id of ids) {
      const { x, z, size } = layout[id];
      point.set(x, size[1] + 1.5, z).project(camera);
      positions[id] = { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
    }
    onFrame(positions);
  }
  function invalidate() {
    frame ||= requestAnimationFrame(draw);
  }

  const ray = new Raycaster();
  function under(e: PointerEvent | MouseEvent) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    return (ray.intersectObjects(hits)[0]?.object.name as StationId | undefined) ?? null;
  }
  let down = { x: 0, y: 0 };
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY };
    move = null;
  };
  const onHover = (e: PointerEvent) => {
    if (e.pointerType === "touch" || e.buttons) return;
    const id = under(e);
    if (id === hovered) return;
    hovered = id;
    canvas.style.cursor = id ? "pointer" : "grab";
    paint();
  };
  const onLeave = () => { hovered = null; paint(); };
  const onClick = (e: MouseEvent) => {
    const id = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && under(e);
    if (id) onPick(id);
  };
  // A plain wheel scrolls the page. Pinching, or holding Ctrl or Command, zooms.
  const onWheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onHover);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("click", onClick);
  canvas.addEventListener("wheel", onWheel, { capture: true });
  canvas.addEventListener("webglcontextlost", onLost);
  controls.addEventListener("change", invalidate);

  const resize = new ResizeObserver(() => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.left = -width / height;
    camera.right = width / height;
    move = null;
    const home = viewOf(null).zoom;
    controls.minZoom = home * 0.8;
    controls.maxZoom = home * 6;
    apply(viewOf(selected));
    invalidate();
  });
  resize.observe(canvas);
  renderer.shadowMap.needsUpdate = true;
  paint();

  function dispose() {
    cancelAnimationFrame(frame);
    resize.disconnect();
    controls.dispose();
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onHover);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("click", onClick);
    canvas.removeEventListener("wheel", onWheel, { capture: true });
    canvas.removeEventListener("webglcontextlost", onLost);
    scene.traverse((o) => {
      if (!(o instanceof Mesh || o instanceof LineSegments)) return;
      (o.geometry as BufferGeometry).dispose();
      (o.material as MeshStandardMaterial).dispose();
    });
    environment.dispose();
    renderer.dispose();
  }

  return {
    select(id) { selected = id; paint(); go(viewOf(id)); },
    turn(radians) { const v = move?.to ?? current(); go({ ...v, azimuth: v.azimuth + radians }); },
    zoom(factor) { const v = move?.to ?? current(); go({ ...v, zoom: Math.min(controls.maxZoom, Math.max(controls.minZoom, v.zoom * factor)) }); },
    dispose,
  };
}
