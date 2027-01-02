import type { Incident } from "@/lib/types";

export const incidents: Incident[] = [
  {
    id: "bb-001",
    title: "The robot that moved without moving",
    project: "lite3",
    disciplines: ["robotics", "field"],
    symptom: "The robot stood still. Its geofence tripped anyway.",
    evidence: [{ value: "14.8 m", label: "jump reported by leg odometry while the robot was stationary" }],
    finding: "Leg odometry had reported a jump that did not happen, and the geofence believed it.",
    action: "Bounded each odometry step by maximum speed × elapsed time.",
    outcome: "Steps larger than the robot could physically make are bounded before they are used.",
    uncertainty: "Why the leg odometry produced the jump is not documented.",
    lesson: "Never trust one sensor.",
    demo: "odometry",
    nodes: ["locomotion", "watchdog"],
  },
  {
    id: "bb-002",
    title: "The walls that didn't exist",
    project: "lite3",
    disciplines: ["robotics"],
    symptom: "Nav2 kept cancelling paths through open space.",
    evidence: [
      { value: "1,375 of 1,427", label: "map blobs were speckle" },
      { value: "8,372 to 372", label: "false wall cells, before and after filtering" },
      { value: "6×", label: "faster grid update after vectorising" },
    ],
    bars: { of: 8372, note: "False wall cells, drawn to scale.", items: [{ label: "Before filtering", text: "8,372", value: 8372, alert: true }, { label: "After filtering", text: "372", value: 372 }] },
    finding: "LiDAR speckle was forming fake walls in the map, and the planner treated them as real.",
    action: "Filtered the speckle and vectorised the grid update.",
    outcome: "False wall cells fell by about 95%, and the grid update ran 6× faster.",
    uncertainty: "No before and after maps are included here. The demo uses synthetic data.",
    lesson: "Measure before trusting the setup.",
    demo: "lidar",
    nodes: ["lidar", "slam", "nav2"],
  },
  {
    id: "bb-003",
    title: "The computer that ran near 100 °C",
    project: "lite3",
    disciplines: ["robotics", "field"],
    symptom: "The Intel NUC was running close to 100 °C.",
    evidence: [
      { value: "Near 100 °C", label: "NUC temperature" },
      { value: "82%", label: "of one run spent above 80 °C" },
    ],
    bars: { of: 100, note: "Share of one run, drawn to scale.", items: [{ label: "Above 80 °C", text: "82%", value: 82, alert: true }] },
    attachment: {
      src: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/lite3/nuc-temperature-chart.webp`,
      alt: "Chart of NUC temperature over a 14-minute run. It stays near 100 °C for the first five minutes or so, then drops and mostly moves between 76 and 90 °C.",
      caption: "Recorded data. NUC temperature over a 14:27 practice run, from the monitoring dashboard.",
    },
    finding: "The NUC was short of thermal headroom. Measurements showed latency was worst on the robot's system computer.",
    action: "Moved camera processing to the Raspberry Pi and ran SLAM locally.",
    outcome: "The load was redistributed. No temperature after the change is documented.",
    uncertainty: "The size of the improvement was not recorded, so none is claimed.",
    lesson: "Moving load between computers can beat optimising code.",
    nodes: ["nuc", "pi", "camera", "slam"],
  },
  {
    id: "bb-005",
    title: "The safety check that expired",
    project: "lite3",
    disciplines: ["robotics", "field"],
    symptom: "During the competition run, the LiDAR map froze. Navigation needed a reset.",
    evidence: [{ value: "1", label: "navigation restart during the run" }],
    finding: "What froze the map is not documented. Separately, there was a known weakness: the stale-LiDAR check ran once at startup, a time-of-check versus time-of-use gap.",
    action: "Navigation was reset during the run.",
    outcome: "The run continued after losing time. Continuous monitoring is identified as necessary; it was not in place for the run.",
    uncertainty: "The startup-only check is not a proven cause of the freeze, or of the time lost.",
    lesson: "A safety check has to keep running for as long as the thing it protects.",
    nodes: ["lidar", "watchdog", "nav2"],
  },
  {
    id: "bb-006",
    title: "The disappearing sensor stream",
    project: "lite3",
    disciplines: ["robotics", "field"],
    symptom: "The robot kept stopping while roaming.",
    evidence: [
      { value: "0.65 s", label: "LiDAR and IMU dropouts" },
      { value: "0.5 s", label: "hard safety stop, left unchanged" },
    ],
    finding: "The stops were traced to short dropouts in the LiDAR and IMU data.",
    action: "Retuned the advisory timeouts. Kept the hard safety stops at 0.5 s.",
    outcome: "Advisory behaviour changed without weakening the hard stop.",
    uncertainty: "The retuned advisory values and the cause of the dropouts are not documented here.",
    lesson: "Robot health, including sensor rates, is part of the problem.",
    nodes: ["lidar", "watchdog"],
  },
];

export const incidentById = (id: string) => {
  const incident = incidents.find((i) => i.id === id);
  if (!incident) throw new Error(`Unknown incident: ${id}`);
  return incident;
};
