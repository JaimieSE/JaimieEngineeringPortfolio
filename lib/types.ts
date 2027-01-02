export type Ownership = "mine" | "team" | "teammate" | "external" | "pending" | "ongoing";

/** A factual statement that always carries who it belongs to. */
export interface Statement {
  owner: Ownership;
  text: string;
}

export type Discipline = "robotics" | "automation" | "mechatronics" | "field";
export type StationId = "arena" | "automation" | "motion" | "electronics" | "software";
export type DemoId = "architecture" | "lidar" | "odometry" | "replay" | "assembly" | "dallegs" | "inverter";

/** A development stage. Stages are categories, not dated events, unless `date` is documented. */
export interface Stage {
  name: string;
  note: string;
  state: "done" | "ongoing" | "pending";
  date?: string;
  incident?: string;
}

export type MediaKind = "photo" | "video" | "cad-image" | "drawing" | "screenshot" | "concept";
/** Where a picture appears. Each slot of a project can hold different media. */
export type MediaSlot = "preview" | "hero" | "detail";

/** One published file. `concept` must never be used for real project material, or the reverse. */
export interface Media {
  project: string;
  slots: MediaSlot[];
  kind: MediaKind;
  src: string;
  width: number;
  height: number;
  /** Empty for concept renders, which are decorative. */
  alt: string;
  caption: string;
  owner: Ownership;
  /** Still frame, required for video. */
  poster?: string;
}

/** What a project card says: the problem, my part, and what is documented. */
export interface Preview {
  challenge: string;
  mine: string;
  results: { value: string; label: string; owner: Ownership }[];
  /** Ids from content/skills.ts. */
  skills: string[];
}

export interface Project {
  slug: string;
  title: string;
  headline: string;
  summary: string;
  tier: "flagship" | "core" | "supporting";
  when?: string;
  team?: string;
  role: string;
  status: string;
  station: StationId;
  disciplines: Discipline[];
  problem?: string;
  preview?: Preview;
  work: Statement[];
  decisions?: { title: string; why: string }[];
  results?: Statement[];
  limits?: string[];
  lessons?: string[];
  stages?: Stage[];
  demos?: DemoId[];
  related?: string[];
}

export interface Incident {
  /** Anchor on /black-box, e.g. "bb-001". */
  id: string;
  title: string;
  project: string;
  disciplines: Discipline[];
  symptom: string;
  evidence: { value: string; label: string }[];
  /** Documented values drawn to one scale, where `of` is the full length. */
  bars?: { of: number; note: string; items: { label: string; text: string; value: number; alert?: boolean }[] };
  /** A published file that shows the recorded data. */
  attachment?: { src: string; alt: string; caption: string };
  finding: string;
  action: string;
  outcome: string;
  uncertainty: string;
  lesson: string;
  demo?: DemoId;
  nodes?: string[];
}

export type SkillLevel = "Solid" | "Working knowledge" | "AI-assisted" | "Weak or none";

export interface Skill {
  id: string;
  name: string;
  level: SkillLevel;
  note?: string;
  /** Only projects where use of the skill is documented. */
  evidence: { project: string; how: string }[];
  incidents?: string[];
}
