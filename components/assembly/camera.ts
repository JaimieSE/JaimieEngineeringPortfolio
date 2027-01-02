import { type Box3, MathUtils, Vector3 } from "three";

export interface View { target: Vector3; zoom: number; azimuth: number; polar: number }
export type ViewName = "iso" | "front" | "side" | "top";

export const orientations: Record<ViewName, { azimuth: number; polar: number }> = {
  iso: { azimuth: Math.PI / 4, polar: Math.acos(1 / Math.sqrt(3)) },
  front: { azimuth: 0, polar: Math.PI / 2 },
  side: { azimuth: Math.PI / 2, polar: Math.PI / 2 },
  top: { azimuth: 0, polar: 0 },
};

/** Exactly overhead the heading is undefined, so the camera stops just short of the poles. */
export const clampPolar = (polar: number) => MathUtils.clamp(polar, 1e-4, Math.PI - 1e-4);

/** Screen axes of a camera at this orientation, in model space. */
export function axes(azimuth: number, polar: number) {
  const out = new Vector3().setFromSphericalCoords(1, polar, azimuth);
  const right = new Vector3(Math.cos(azimuth), 0, -Math.sin(azimuth));
  return { right, up: new Vector3().crossVectors(out, right), out };
}

/** The view that centres these boxes and fills `fill` of the viewport. Zoom is pixels per metre. */
export function fitView(boxes: Box3[], { azimuth, polar }: { azimuth: number; polar: number }, width: number, height: number, fill = 0.86): View {
  const target = new Vector3();
  const corner = new Vector3();
  const spans = Object.values(axes(azimuth, polar)).map((axis) => {
    let min = Infinity;
    let max = -Infinity;
    for (const { min: a, max: b } of boxes) {
      for (let i = 0; i < 8; i++) {
        const d = corner.set(i & 1 ? a.x : b.x, i & 2 ? a.y : b.y, i & 4 ? a.z : b.z).dot(axis);
        min = Math.min(min, d);
        max = Math.max(max, d);
      }
    }
    target.addScaledVector(axis, (min + max) / 2);
    return max - min;
  });
  return { target, zoom: fill * Math.min(width / spans[0], height / spans[1]), azimuth, polar };
}
