import type { Ownership } from "@/lib/types";

export type GroupId = "sensing" | "understanding" | "deciding" | "acting" | "computing" | "safety";

/** Functional groups, with their frame on the wide-screen canvas as [left, top, width, height] in percent. */
export const archGroups: { id: GroupId; name: string; frame: [number, number, number, number] }[] = [
  { id: "sensing", name: "Sensing", frame: [0, 0, 23, 60] },
  { id: "understanding", name: "Understanding", frame: [27, 0, 23, 60] },
  { id: "deciding", name: "Deciding", frame: [54, 0, 23, 60] },
  { id: "acting", name: "Acting", frame: [81, 0, 19, 60] },
  { id: "computing", name: "Computing", frame: [0, 72, 50, 28] },
  { id: "safety", name: "Safety", frame: [54, 72, 46, 28] },
];

export interface ArchNode {
  id: string;
  name: string;
  kind: "hardware" | "software";
  owner: Ownership;
  purpose: string;
  mine: string;
  incidents: string[];
  skills: string[];
  group: GroupId;
  /** Centre of the node on the wide-screen canvas, in percent. */
  x: number;
  y: number;
}

/** A conceptual, functional view. Exact ROS nodes, topics and message paths are not documented here. */
export const archNodes: ArchNode[] = [
  { id: "lidar", name: "Livox MID-360 LiDAR", kind: "hardware", owner: "external", group: "sensing", x: 11.5, y: 22, purpose: "Measures the shape of the space around the robot.", mine: "Filtered speckle from the resulting map and traced 0.65 s dropouts in the data.", incidents: ["bb-002", "bb-005", "bb-006"], skills: ["diagnostics", "slam"] },
  { id: "slam", name: "FAST-LIO SLAM", kind: "software", owner: "external", group: "understanding", x: 38.5, y: 22, purpose: "Turns LiDAR and IMU data into a map and a position.", mine: "Ran it locally after measuring where latency was worst.", incidents: ["bb-002", "bb-003"], skills: ["slam"] },
  { id: "nav2", name: "Nav2", kind: "software", owner: "external", group: "deciding", x: 65.5, y: 22, purpose: "Plans paths through the map and follows them.", mine: "Fixed the fake walls that made it cancel paths, and used it within my navigation architecture.", incidents: ["bb-002", "bb-005"], skills: ["nav2", "ros2"] },
  { id: "locomotion", name: "Lite3 locomotion", kind: "hardware", owner: "external", group: "acting", x: 90.5, y: 22, purpose: "Walks, climbs and reports leg odometry.", mine: "Added the plausibility bound on its odometry and the handoff into stair climbing.", incidents: ["bb-001"], skills: ["diagnostics"] },
  { id: "camera", name: "Orbbec RGB-D camera", kind: "hardware", owner: "external", group: "sensing", x: 11.5, y: 46, purpose: "Provides colour and depth images.", mine: "Moved its processing to the Raspberry Pi. It also triggers the stair-climb handoff.", incidents: ["bb-003"], skills: ["vision"] },
  { id: "perception", name: "Perception model", kind: "software", owner: "teammate", group: "understanding", x: 38.5, y: 46, purpose: "Recognises objects, QR codes and signs.", mine: "Integration with navigation only. The model is a teammate's work.", incidents: [], skills: ["vision"] },
  { id: "exploration", name: "Exploration", kind: "software", owner: "mine", group: "deciding", x: 65.5, y: 46, purpose: "Decides where to go next, using a 1 m course-grid memory and room scans from doorways.", mine: "Designed the navigation and exploration architecture.", incidents: [], skills: ["ros2", "nav2"] },
  { id: "watchdog", name: "Safety watchdog and checks", kind: "software", owner: "mine", group: "safety", x: 77.5, y: 88, purpose: "An independent watchdog, a geofence and a stale-LiDAR check. How they are divided internally is not documented here.", mine: "Designed the independent watchdog. When I retuned the advisory timeouts, the hard safety stops stayed at 0.5 s.", incidents: ["bb-001", "bb-005", "bb-006"], skills: ["diagnostics"] },
  { id: "pi", name: "Raspberry Pi 5", kind: "hardware", owner: "external", group: "computing", x: 11.5, y: 88, purpose: "Runs the camera processing.", mine: "Moved camera processing here.", incidents: ["bb-003"], skills: ["raspberry-pi"] },
  { id: "nuc", name: "Intel NUC", kind: "hardware", owner: "external", group: "computing", x: 38.5, y: 88, purpose: "Runs part of the computing. It ran near 100 °C. No temperature after the load was redistributed is documented.", mine: "Measured its temperature and redistributed the load.", incidents: ["bb-003"], skills: ["diagnostics"] },
];

export interface ArchEdge {
  from: string;
  to: string;
  label: string;
  /** Line on the wide-screen canvas, in percent, ending at the arrowhead. */
  path: [number, number][];
}

export const archEdges: ArchEdge[] = [
  { from: "lidar", to: "slam", label: "LiDAR and IMU data", path: [[21, 22], [29, 22]] },
  { from: "slam", to: "nav2", label: "map and position", path: [[48, 22], [56, 22]] },
  { from: "nav2", to: "locomotion", label: "motion", path: [[75, 22], [82.5, 22]] },
  { from: "camera", to: "perception", label: "images", path: [[21, 46], [29, 46]] },
  { from: "perception", to: "exploration", label: "detections", path: [[48, 46], [56, 46]] },
  { from: "exploration", to: "nav2", label: "where to go next", path: [[65.5, 39.5], [65.5, 28.5]] },
  { from: "lidar", to: "watchdog", label: "sensor freshness", path: [[21, 25.5], [25, 25.5], [25, 66], [68, 66], [68, 81.5]] },
  { from: "locomotion", to: "watchdog", label: "leg odometry", path: [[88, 28.5], [88, 81.5]] },
  { from: "camera", to: "pi", label: "camera processing", path: [[11.5, 52.5], [11.5, 81.5]] },
];
