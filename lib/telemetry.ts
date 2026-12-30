/**
 * Recorded-run format (JSON). Times are seconds on any clock, as long as every part uses the same one.
 *
 * { "title": "...", "source": "recorded" | "synthetic",
 *   "pose":     { "samples": [[t, x, y, yaw], ...], "maxGap": 0.5 },               metres, radians, x right and y up
 *   "channels": [{ "name": "...", "unit": "°C", "samples": [[t, value], ...], "maxGap": 2 }],
 *   "events":   [{ "t": 12.5, "label": "...", "detail": "...", "incident": "bb-006" }],
 *   "map":      { "resolution": 0.05, "origin": [x, y], "rows": ["##..", "#..?"] } }  # wall, . free, ? unknown, top row first
 *
 * A session exported as JSON from the Lite3 Monitoring Dashboard is accepted too: see fromDashboard.
 *
 * Every part is optional, but at least one of pose, channels and events must hold data.
 * Missing data is never filled in. A value holds until the next sample, or until `maxGap` seconds
 * have passed (by default three typical intervals), and then reads as no data. A null value reads as no data at once.
 */
export interface Series<T> {
  t: number[];
  v: (T | null)[];
  maxGap: number;
}
export interface Pose { x: number; y: number; yaw: number | null }
export interface Channel extends Series<number> { name: string; unit: string }
export interface RunEvent { t: number; label: string; detail?: string; incident?: string }
export interface GridMap { resolution: number; origin: [number, number]; rows: string[] }
export interface Recording {
  title: string;
  source: "recorded" | "synthetic";
  duration: number;
  pose: Series<Pose> | null;
  channels: Channel[];
  events: RunEvent[];
  map: GridMap | null;
  /** Samples and events left out because they were malformed or out of order. */
  skipped: number;
  /** Something the viewer should know about how the file was read. */
  note?: string;
}

export class RecordingError extends Error {}

const isNumber = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
const isObject = (o: unknown): o is Record<string, unknown> => typeof o === "object" && o !== null && !Array.isArray(o);
const text = (s: unknown) => (typeof s === "string" && s.trim() ? s.trim().slice(0, 300) : undefined);

export function parseRecording(json: string): Recording {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new RecordingError("This file is not valid JSON. Write missing values as null, not NaN.");
  }
  if (!isObject(raw)) throw new RecordingError("This file is not a recording: the top level must be an object.");
  if (isDashboardSession(raw)) raw = fromDashboard(raw);
  if (!isObject(raw)) throw new RecordingError("This file is not a recording.");
  if (raw.source !== "recorded" && raw.source !== "synthetic") throw new RecordingError('Set "source" to "recorded" or "synthetic", so the replay can say which it is.');

  let skipped = 0;
  function series<T>(part: unknown, where: string, read: (sample: unknown[]) => T | null | undefined): Series<T> | null {
    if (!isObject(part) || !Array.isArray(part.samples)) throw new RecordingError(`${where} needs a "samples" list.`);
    const { maxGap } = part;
    if (maxGap !== undefined && !(isNumber(maxGap) && maxGap > 0)) throw new RecordingError(`${where} has a "maxGap" that is not a positive number of seconds.`);
    const t: number[] = [];
    const v: (T | null)[] = [];
    for (const sample of part.samples) {
      const value = Array.isArray(sample) ? read(sample) : undefined;
      if (value === undefined || !isNumber(sample[0]) || (t.length && sample[0] <= t[t.length - 1])) skipped++;
      else {
        t.push(sample[0]);
        v.push(value);
      }
    }
    return t.length ? { t, v, maxGap: maxGap ?? typicalInterval(t) * 3 } : null;
  }

  const pose = raw.pose === undefined ? null : series<Pose>(raw.pose, "The pose", ([, x, y, yaw]) => {
    if (x === null || y === null) return null;
    return isNumber(x) && isNumber(y) ? { x, y, yaw: isNumber(yaw) ? yaw : null } : undefined;
  });

  if (raw.channels !== undefined && !Array.isArray(raw.channels)) throw new RecordingError('"channels" must be a list.');
  const channels = (raw.channels ?? []).flatMap((c: unknown, i: number) => {
    const name = isObject(c) && text(c.name);
    if (!name) throw new RecordingError(`Channel ${i + 1} needs a "name".`);
    const data = series<number>(c, `Channel "${name}"`, ([, value]) => (value === null || isNumber(value) ? value : undefined));
    return data ? [{ ...data, name, unit: text(c.unit) ?? "" }] : [];
  }) as Channel[];

  if (raw.events !== undefined && !Array.isArray(raw.events)) throw new RecordingError('"events" must be a list.');
  const events: RunEvent[] = [];
  for (const e of raw.events ?? []) {
    const label = isObject(e) && text(e.label);
    if (label && isNumber(e.t)) events.push({ t: e.t, label, detail: text(e.detail), incident: text(e.incident) });
    else skipped++;
  }
  events.sort((a, b) => a.t - b.t);

  const parts = [pose?.t, ...channels.map((c) => c.t), events.map((e) => e.t)].filter((t) => t?.length) as number[][];
  if (!parts.length) throw new RecordingError("This recording has no usable samples or events.");
  // Everything is shifted together, so the replay starts at zero whatever clock was used.
  const start = Math.min(...parts.map((t) => t[0]));
  const duration = Math.max(...parts.map((t) => t[t.length - 1])) - start;
  for (const s of [pose, ...channels]) if (s) s.t = s.t.map((t) => t - start);
  for (const e of events) e.t -= start;

  return { title: text(raw.title) ?? "Untitled recording", source: raw.source, duration, pose, channels, events, map: parseMap(raw.map), skipped, note: text(raw.note) };
}

type DashboardSession = Record<string, unknown> & { samples: unknown[] };
const isDashboardSession = (o: Record<string, unknown>): o is DashboardSession => Array.isArray(o.samples) && "mode" in o && "started_at" in o;

/** Rewrites a session exported as JSON from the Lite3 Monitoring Dashboard's History page (session version 1). */
function fromDashboard(session: DashboardSession) {
  if (session.version !== 1) throw new RecordingError("This dashboard session is not version 1, the only version the replay can read.");
  if (session.mode !== "ros" && session.mode !== "sim") throw new RecordingError('The dashboard did not note whether this run was the robot or the simulator. If you are certain, set "mode" to "ros" or "sim" in the file.');

  const samples = session.samples.filter(isObject);
  const time = (t: unknown) => (isNumber(t) ? t / 1000 : null);
  // The dashboard repeats the last distance and area while the link is down, which would pass for data.
  const channel = (name: string, unit: string, read: (s: Record<string, unknown>) => unknown) => ({
    name, unit, samples: samples.map((s) => [time(s.t), s.link === "live" ? read(s) ?? null : null]),
  });
  const rates = (s: Record<string, unknown>) => (isObject(s.rates) ? s.rates : {});
  const topics = [...new Set(samples.flatMap((s) => Object.keys(rates(s))))];

  // Without a map the dashboard falls back to odometry, whose origin differs, so only one frame can be drawn.
  const frames = new Map<unknown, number>();
  for (const s of samples) if (s.pose_valid === true) frames.set(s.frame, (frames.get(s.frame) ?? 0) + 1);
  const [main, ...others] = [...frames].sort((a, b) => b[1] - a[1]).map(([frame]) => frame);

  return {
    title: session.label || session.id,
    source: session.mode === "ros" ? "recorded" : "synthetic",
    pose: { samples: samples.map((s) => [time(s.t), ...(s.pose_valid === true && s.frame === main ? [s.x, s.y, s.yaw] : [null, null, null])]) },
    channels: [
      channel("Speed", "m/s", (s) => s.speed),
      channel("Link delay, round trip", "ms", (s) => s.link_rtt_ms),
      channel("Distance travelled", "m", (s) => s.distance_m),
      channel("Explored area", "m²", (s) => s.known_area_m2),
      ...topics.map((topic) => channel(`Rate of ${topic}`, "Hz", (s) => rates(s)[topic])),
    ].filter((c) => c.samples.some(([, v]) => v !== null)),
    events: (Array.isArray(session.events) ? session.events : []).map((e) => (isObject(e)
      ? { t: time(e.t), label: e.message, detail: e.level === "error" ? "Error" : e.level === "warn" ? "Warning" : undefined }
      : e)),
    note: others.length ? `Positions given in the ${others.join(", ")} frame are left out, because their origin differs from the ${main} frame shown.` : undefined,
  };
}

function parseMap(map: unknown): GridMap | null {
  if (map === undefined) return null;
  const { resolution, origin, rows } = isObject(map) ? map : {};
  const ok = isNumber(resolution) && resolution > 0
    && Array.isArray(origin) && origin.length === 2 && origin.every(isNumber)
    && Array.isArray(rows) && rows.length > 0 && rows.length <= 2000
    && rows.every((r) => typeof r === "string" && r.length === rows[0].length && /^[#.?]{1,2000}$/.test(r));
  if (!ok) throw new RecordingError('The map needs a "resolution", an "origin" of [x, y], and "rows" of equal length using only #, . and ?, at most 2000 by 2000.');
  return { resolution, origin: origin as [number, number], rows };
}

function typicalInterval(t: number[]) {
  const steps = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b);
  return steps.length ? steps[Math.floor(steps.length / 2)] : Infinity;
}

/** Index of the last time at or before `t`, or -1. */
export function indexAt(times: number[], t: number) {
  let lo = 0;
  let hi = times.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (times[mid] <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo - 1;
}

/** The value in force at `t`, or null when there is none. Never interpolated. */
export function valueAt<T>({ t: times, v, maxGap }: Series<T>, t: number): T | null {
  const i = indexAt(times, t);
  // Tolerance so that a gap of exactly maxGap still counts as covered.
  return i < 0 || t - times[i] > maxGap + 1e-9 ? null : v[i];
}

/** Spans [from, to] within the run where the series has no data. */
export function gaps({ t, v, maxGap }: Series<unknown>, duration: number) {
  const out: [number, number][] = [];
  const add = (from: number, to: number) => {
    if (to - from <= 1e-9) return;
    const last = out[out.length - 1];
    if (last && from - last[1] <= 1e-9) last[1] = to;
    else out.push([from, to]);
  };
  add(0, t[0]);
  t.forEach((from, i) => {
    const to = t[i + 1] ?? duration;
    if (v[i] === null) add(from, to);
    else add(Math.min(from + maxGap, to), to);
  });
  return out;
}

/** Runs of consecutive samples with no gap between them, as index ranges [first, last]. */
export function runs({ t, v, maxGap }: Series<unknown>) {
  const out: [number, number][] = [];
  t.forEach((time, i) => {
    if (v[i] === null) return;
    const last = out[out.length - 1];
    if (last && last[1] === i - 1 && time - t[i - 1] <= maxGap + 1e-9) last[1] = i;
    else out.push([i, i]);
  });
  return out;
}
