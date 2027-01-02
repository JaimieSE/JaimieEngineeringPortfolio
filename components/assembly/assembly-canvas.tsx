"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type Ref, type RefObject, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import {
  BufferGeometry, DirectionalLight, Float32BufferAttribute, LineBasicMaterial, LineSegments, MathUtils, Mesh, NeutralToneMapping, type Object3D,
  type OrthographicCamera, PCFShadowMap, PlaneGeometry, PMREMGenerator, ShadowMaterial, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { axes, clampPolar, fitView, orientations, type View, type ViewName } from "./camera";
import type { Model } from "./model";

export { loadModel } from "./model";

const MOVE_MS = 500;

export interface ViewerApi {
  view: (name: ViewName) => void;
  turn: (azimuth: number, polar: number) => void;
  zoom: (factor: number) => void;
  /** Moves the view by pixels. */
  pan: (x: number, y: number) => void;
}

interface Props {
  model: Model;
  hidden: ReadonlySet<string>;
  /** Components to highlight. */
  highlighted: string[];
  /** From 0, assembled, to 1. */
  explode: number;
  wireframe: boolean;
  /** One finger turns the model in every direction, and the page does not scroll. */
  freeTouch: boolean;
  reduced: boolean;
  /** A new value fits the visible components to the viewport. */
  fit: number;
  triad: RefObject<SVGSVGElement | null>;
  ref: Ref<ViewerApi>;
  onPick: (node: string | null) => void;
  onReady: () => void;
  onLost: () => void;
}

/** Floor grid that fades out with distance, in steps of 1, 2 or 5. */
function gridLines(reach: number) {
  const rough = reach / 8;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = power * [1, 2, 5, 10].find((n) => n * power >= rough)!;
  const n = Math.ceil((reach * 1.6) / step);
  const position: number[] = [];
  const color: number[] = [];
  const add = (x: number, z: number) => {
    position.push(x * step, 0, z * step);
    color.push(0.62, 0.7, 0.74, 0.32 * Math.max(0, 1 - Math.hypot(x, z) / n) ** 1.3);
  };
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j < n; j++) { add(i, j); add(i, j + 1); add(j, i); add(j + 1, i); }
  }
  return new BufferGeometry().setAttribute("position", new Float32BufferAttribute(position, 3)).setAttribute("color", new Float32BufferAttribute(color, 4));
}

function useStudio({ center, reach }: Model) {
  const { gl, scene } = useThree();
  const ground = useMemo(() => {
    const grid = new LineSegments(gridLines(reach), new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
    const shadow = new Mesh(new PlaneGeometry(reach * 4, reach * 4).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.42, depthWrite: false }));
    shadow.receiveShadow = true;
    shadow.add(grid);
    shadow.position.set(center.x, 0, center.z);
    return shadow;
  }, [center, reach]);
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.7;
    const sun = new DirectionalLight("#fff4e6", 2.6);
    sun.position.set(-0.35, 1, 0.5).normalize().multiplyScalar(reach * 3).add(center);
    sun.target.position.copy(center);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = reach * 0.004;
    sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -reach * 1.2, right: reach * 1.2, top: reach * 1.2, bottom: -reach * 1.2, near: reach, far: reach * 6 });
    scene.add(sun, sun.target, ground);
    return () => {
      scene.environment = null;
      scene.remove(sun, sun.target, ground);
      environment.dispose();
      sun.dispose();
      for (const o of [ground, ground.children[0] as LineSegments]) {
        o.geometry.dispose();
        (o.material as ShadowMaterial).dispose();
      }
    };
  }, [gl, scene, ground, center, reach]);
  return ground;
}

interface Pose extends View { explode: number }

function Scene({ model, hidden, highlighted, explode, wireframe, freeTouch, reduced, fit, triad, ref, onPick, onReady, onLost }: Props) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera) as OrthographicCamera;
  const { width, height } = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const ground = useStudio(model);
  const controls = useRef<OrbitControls>(null);
  const exploded = useRef(0);
  const move = useRef<{ from: Pose; to: Pose; start: number; camera: boolean } | null>(null);

  useEffect(() => {
    const canvas = gl.domElement;
    const c = new OrbitControls(camera, canvas);
    c.enableDamping = !reduced;
    c.dampingFactor = 0.12;
    controls.current = c;
    camera.near = 0;
    camera.far = model.reach * 12;
    // A plain wheel scrolls the page. Pinching, or holding Ctrl or Command, zooms.
    const onWheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); };
    const onChange = () => invalidate();
    const onStart = () => { if (move.current) move.current.camera = false; };
    c.addEventListener("change", onChange);
    c.addEventListener("start", onStart);
    canvas.addEventListener("wheel", onWheel, { capture: true });
    canvas.addEventListener("webglcontextlost", onLost);
    onReady();
    return () => {
      c.dispose();
      canvas.removeEventListener("wheel", onWheel, { capture: true });
      canvas.removeEventListener("webglcontextlost", onLost);
    };
    // The callbacks are stable and the rest is fixed for one opened viewer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, camera, model]);

  // Otherwise a vertical swipe scrolls the page and a sideways one turns the model.
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.style.touchAction = freeTouch ? "none" : "pan-y";
    // The start of a page swipe reaches the controls before the browser takes it over, so a finger cannot tilt the model.
    const limit = (min: number, max: number) => Object.assign(controls.current!, { minPolarAngle: min, maxPolarAngle: max });
    const lock = (e: PointerEvent) => { if (e.pointerType === "touch" && !freeTouch) { const polar = controls.current!.getPolarAngle(); limit(polar, polar); } };
    const release = () => limit(0, Math.PI);
    canvas.addEventListener("pointerdown", lock);
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    return () => {
      canvas.removeEventListener("pointerdown", lock);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", release);
    };
  }, [gl, freeTouch]);

  function apply(pose: Pose, moveCamera = true) {
    exploded.current = pose.explode;
    let floor = Infinity;
    for (const { object, home, offset, box } of model.parts.values()) {
      object.position.copy(home).addScaledVector(offset, pose.explode);
      floor = Math.min(floor, box.min.y + offset.y * pose.explode);
    }
    ground.position.y = floor;
    gl.shadowMap.needsUpdate = true;
    if (!moveCamera) return;
    const c = controls.current!;
    // Drops what is left of a drag's glide, which would otherwise end this move in the wrong place.
    c.enableDamping = false;
    c.update();
    c.enableDamping = !reduced;
    c.target.copy(pose.target);
    camera.position.setFromSphericalCoords(model.reach * 6, clampPolar(pose.polar), pose.azimuth).add(pose.target);
    camera.zoom = pose.zoom;
    camera.updateProjectionMatrix();
    // A click can arrive before the next frame.
    c.update();
    camera.updateMatrixWorld();
  }

  const current = (): Pose => ({
    target: controls.current!.target.clone(), zoom: camera.zoom, azimuth: controls.current!.getAzimuthalAngle(), polar: controls.current!.getPolarAngle(), explode: exploded.current,
  });

  function go(to: Partial<Pose>, jump = reduced) {
    const from = current();
    const end = { ...(move.current?.camera ? move.current.to : from), explode, ...to };
    // Turn the short way round.
    end.azimuth = from.azimuth + MathUtils.euclideanModulo(end.azimuth - from.azimuth + Math.PI, 2 * Math.PI) - Math.PI;
    move.current = jump ? null : { from, to: end, start: performance.now(), camera: true };
    if (jump) apply(end);
    invalidate();
  }

  function fitted(orientation: { azimuth: number; polar: number }) {
    const all = [...model.parts].map(([node, { box, offset }]) => ({ node, box: box.clone().translate(offset.clone().multiplyScalar(explode)) }));
    const shown = all.filter(({ node }) => !hidden.has(node));
    return fitView((shown.length ? shown : all).map(({ box }) => box), orientation, width, height);
  }

  const started = useRef(false);
  useEffect(() => {
    const c = controls.current!;
    const home = fitted(orientations.iso).zoom;
    c.minZoom = Math.min(c.minZoom || home, home * 0.3);
    c.maxZoom = Math.max(c.maxZoom === Infinity ? 0 : c.maxZoom, home * 12);
    go(fitted(started.current ? move.current?.to ?? current() : orientations.iso), reduced || !started.current);
    started.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, explode, fit, width, height]);

  useEffect(() => {
    for (const [node, { object, surfaces }] of model.parts) {
      object.visible = !hidden.has(node);
      const on = highlighted.includes(node);
      for (const { mesh, color, glow, edges } of surfaces) {
        const m = mesh.material;
        m.color.setHex(on ? 0xff632b : color);
        m.emissive?.setHex(on ? 0x5a1400 : glow);
        // Faint surfaces give curved parts an outline that the edge lines alone do not have.
        m.transparent = wireframe;
        m.opacity = wireframe ? (on ? 0.25 : 0.07) : 1;
        m.depthWrite = !wireframe;
        m.needsUpdate = true;
        mesh.castShadow = !wireframe;
        edges.color.set(!wireframe ? "#0a0c0e" : on ? "#ff632b" : "#c3ccd0");
        edges.opacity = wireframe ? 1 : 0.6;
      }
    }
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [gl, invalidate, model, hidden, highlighted, wireframe]);

  useImperativeHandle(ref, () => {
    const c = () => controls.current!;
    const base = () => (move.current?.camera ? move.current.to : current());
    return {
      view: (name) => go(fitted(orientations[name])),
      turn: (azimuth, polar) => { const v = base(); go({ azimuth: v.azimuth + azimuth, polar: clampPolar(v.polar + polar) }); },
      zoom: (factor) => go({ zoom: MathUtils.clamp(base().zoom * factor, c().minZoom, c().maxZoom) }),
      pan: (x, y) => {
        const v = base();
        const { right, up } = axes(v.azimuth, v.polar);
        go({ target: v.target.clone().addScaledVector(right, x / v.zoom).addScaledVector(up, y / v.zoom) });
      },
    };
  });

  const arrow = useMemo(() => new Vector3(), []);
  useFrame(() => {
    const m = move.current;
    if (m) {
      const t = Math.min(1, Math.max(0, (performance.now() - m.start) / MOVE_MS));
      const k = t * t * (3 - 2 * t);
      const mix = (key: "azimuth" | "polar" | "explode") => MathUtils.lerp(m.from[key], m.to[key], k);
      apply({ target: m.from.target.clone().lerp(m.to.target, k), zoom: m.from.zoom * (m.to.zoom / m.from.zoom) ** k, azimuth: mix("azimuth"), polar: mix("polar"), explode: mix("explode") }, m.camera);
      if (t === 1) move.current = null;
      else invalidate();
    }
    controls.current?.update();
    camera.updateMatrixWorld();
    for (const [i, axis] of [...(triad.current?.children ?? [])].entries()) {
      arrow.set(0, 0, 0).setComponent(i, 1).transformDirection(camera.matrixWorldInverse);
      const [line, label] = axis.children;
      line.setAttribute("x2", `${arrow.x * 20}`);
      line.setAttribute("y2", `${arrow.y * -20}`);
      label.setAttribute("x", `${arrow.x * 29}`);
      label.setAttribute("y", `${arrow.y * -29}`);
      // An axis that points at the viewer has no room for its letter.
      label.setAttribute("opacity", Math.hypot(arrow.x, arrow.y) < 0.3 ? "0" : "1");
    }
  });

  function shownPart(object: Object3D) {
    const node = object.userData.part as string | undefined;
    return node && !hidden.has(node) ? node : null;
  }

  return (
    <primitive
      object={model.root}
      dispose={null}
      onClick={(e: { delta: number; stopPropagation: () => void; intersections: { object: Object3D }[] }) => {
        e.stopPropagation();
        if (e.delta < 6) onPick(e.intersections.map((h) => shownPart(h.object)).find(Boolean) ?? null);
      }}
    />
  );
}

export function AssemblyCanvas(props: Props) {
  return (
    <Canvas
      orthographic
      frameloop="demand"
      dpr={[1, 2]}
      shadows={{ type: PCFShadowMap, autoUpdate: false }}
      gl={async (defaults) => {
        try {
          return new WebGLRenderer(defaults as ConstructorParameters<typeof WebGLRenderer>[0]);
        } catch {
          // Reported here and never resolved: a rejection would reach the page as an error.
          props.onLost();
          return new Promise<never>(() => {});
        }
      }}
      onCreated={({ gl }) => { gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.05; }}
      onPointerMissed={() => props.onPick(null)}
    >
      <Scene {...props} />
    </Canvas>
  );
}
