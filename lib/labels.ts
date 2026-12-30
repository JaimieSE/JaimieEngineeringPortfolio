import type { DemoId, Discipline, Ownership, StationId } from "./types";

export const ownershipLabel: Record<Ownership, string> = {
  mine: "My contribution",
  team: "Team contribution",
  teammate: "Teammate contribution",
  external: "External technology",
  pending: "Pending verification",
  ongoing: "Ongoing work",
};

export const disciplineLabel: Record<Discipline, string> = {
  robotics: "Robotics integration",
  automation: "Industrial automation",
  mechatronics: "Mechatronics",
  field: "Field application",
};

export const stationLabel: Record<StationId, string> = {
  arena: "Robotics Arena",
  automation: "Automation Bay",
  motion: "Motion Rig",
  electronics: "Electronics Bench",
  software: "Software Terminal",
};

export const demoLabel: Record<DemoId, string> = {
  architecture: "System architecture",
  lidar: "LiDAR speckle filter",
  odometry: "Odometry plausibility check",
  replay: "Mission replay",
  assembly: "Robot assembly",
  dallegs: "Winch geometry",
  inverter: "Inverter waveforms",
};
