import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { DemoId } from "@/lib/types";

/** Each demo is its own chunk, so a page only downloads the ones it shows. */
export const demos: Record<DemoId, ComponentType> = {
  architecture: dynamic(() => import("@/components/diagrams/architecture").then((m) => m.ArchitectureDiagram)),
  lidar: dynamic(() => import("./lidar").then((m) => m.LidarDemo)),
  odometry: dynamic(() => import("./odometry").then((m) => m.OdometryDemo)),
  replay: dynamic(() => import("@/components/telemetry/replay").then((m) => m.MissionReplay)),
  assembly: dynamic(() => import("@/components/project/dallegs-assembly").then((m) => m.DallegsAssembly)),
  dallegs: dynamic(() => import("./dallegs").then((m) => m.DallegsDemo)),
  inverter: dynamic(() => import("./inverter").then((m) => m.InverterDemo)),
};
