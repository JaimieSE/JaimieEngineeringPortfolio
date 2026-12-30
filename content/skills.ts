import type { Skill, SkillLevel } from "@/lib/types";

export const skillLevels: { level: SkillLevel; meaning: string }[] = [
  { level: "Solid", meaning: "Strongest skills." },
  { level: "Working knowledge", meaning: "Used, with limited depth." },
  { level: "AI-assisted", meaning: "Built with AI coding tools, under explicit rules and tests." },
  { level: "Weak or none", meaning: "Gaps, stated plainly." },
];

const lite3 = (how: string) => ({ project: "lite3", how });
const dallegs = (how: string) => ({ project: "dallegs", how });
const innowave = (how: string) => ({ project: "innowave", how });
const inverter = (how: string) => ({ project: "inverter", how });

export const skills: Skill[] = [
  { id: "ros2", name: "ROS 2 (Humble)", level: "Solid", evidence: [lite3("The robot's software stack.")] },
  { id: "nav2", name: "Nav2", level: "Solid", evidence: [lite3("Navigation and exploration.")], incidents: ["bb-002"] },
  { id: "slam", name: "LiDAR SLAM (FAST-LIO)", level: "Solid", evidence: [lite3("Mapping the arena.")], incidents: ["bb-002", "bb-003"] },
  { id: "rviz2", name: "RViz2", level: "Solid", evidence: [lite3("Live indicators of the robot's reasoning.")] },
  { id: "diagnostics", name: "Sensor diagnostics", level: "Solid", evidence: [lite3("Odometry jumps, speckle and dropouts."), innowave("Sensor alignment.")], incidents: ["bb-001", "bb-002", "bb-006"] },
  { id: "python", name: "Python", level: "Solid", evidence: [lite3("Part of the stack."), inverter("PWM generation with pigpio.")] },
  { id: "raspberry-pi", name: "Raspberry Pi", level: "Solid", evidence: [lite3("Took over camera processing."), dallegs("Talks to the ESP32 over MQTT."), inverter("Generates the PWM.")], incidents: ["bb-003"] },
  { id: "esp32", name: "ESP32", level: "Solid", evidence: [dallegs("Raspberry Pi to ESP32 link over MQTT.")] },
  { id: "arduino", name: "Arduino", level: "Solid", evidence: [dallegs("Arduino code for the robot.")] },
  { id: "mqtt", name: "MQTT", level: "Solid", evidence: [dallegs("Raspberry Pi to ESP32 link.")] },
  { id: "gcode", name: "G-code (FluidNC, Marlin)", level: "Solid", evidence: [dallegs("Winch motion with FluidNC.")] },
  { id: "wiring", name: "Wiring and power budgeting", level: "Solid", evidence: [dallegs("Winches and test jig."), { project: "hive", how: "Solar power sizing and wiring." }] },
  { id: "fusion", name: "Fusion 360 (sheet metal, drawings)", level: "Solid", evidence: [innowave("Sheet-metal enclosure and drawings.")] },
  { id: "printing", name: "3D printing", level: "Solid", note: "3D Print Farm Manager, VEX U Robotics (SOAR). Reprinted parts on site at the VEX Asia Open in Wuxi.", evidence: [] },
  { id: "cleanroom", name: "Cleanroom protocols", level: "Solid", evidence: [innowave("Work in cleanrooms.")] },
  { id: "rca", name: "Root cause analysis", level: "Solid", evidence: [innowave("More than 10 written analyses.")] },
  { id: "bom", name: "BOMs", level: "Solid", evidence: [innowave("BOMs, inventory and procurement lists.")] },
  { id: "power-electronics", name: "Power electronics", level: "Working knowledge", note: "One solo inverter.", evidence: [inverter("Hand-soldered single-phase inverter.")] },
  { id: "typescript", name: "TypeScript, Next.js and SQLite", level: "Working knowledge", note: "AI-assisted.", evidence: [] },
  { id: "vision", name: "YOLO and OpenCV integration", level: "Working knowledge", note: "Integration only. The Lite3 perception model was a teammate's work.", evidence: [lite3("Joined perception to navigation.")] },
  { id: "llm", name: "LLM APIs", level: "Working knowledge", evidence: [{ project: "pdfbot", how: "Question answering with Gemini." }] },
  { id: "ai-assisted", name: "AI-assisted development", level: "AI-assisted", note: "Kept reliable with agent rules, handover documents and test suites.", evidence: [lite3("Monitoring dashboard: my concept and specification.")] },
  { id: "cpp", name: "C++ beyond Arduino level", level: "Weak or none", evidence: [] },
  { id: "pytorch", name: "PyTorch", level: "Weak or none", note: "Used briefly.", evidence: [] },
  { id: "matlab", name: "MATLAB", level: "Weak or none", note: "Used once.", evidence: [] },
  { id: "fea", name: "FEA and CFD", level: "Weak or none", note: "None.", evidence: [] },
  { id: "plc", name: "PLCs", level: "Weak or none", note: "None.", evidence: [] },
];
