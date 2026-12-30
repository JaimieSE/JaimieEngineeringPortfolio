import { memo, useMemo } from "react";
import { gaps, indexAt, runs, valueAt, type Channel, type Recording } from "@/lib/telemetry";

const W = 600;
const H = 88;
const PAD = 8;

/** One channel against time. Stretches with no data are hatched, and the line is never drawn across them. */
export const ChannelTrace = memo(function ChannelTrace({ channel, duration, hatch }: { channel: Channel; duration: number; hatch: string }) {
  const { t, v } = channel;
  const range = extent(v);
  if (!range) return null;
  const [min, max] = range;
  const x = (time: number) => (duration ? (time / duration) * W : 0);
  const y = (value: number) => (max === min ? H / 2 : H - PAD - ((value - min) / (max - min)) * (H - 2 * PAD));
  // Long recordings hold far more samples than pixels, so each column keeps its lowest and highest.
  const d = runs(channel).map(([from, to]) => {
    let path = "";
    for (let i = from; i <= to;) {
      const column = Math.floor(x(t[i]));
      let lo = i;
      let hi = i;
      for (; i <= to && Math.floor(x(t[i])) === column; i++) {
        if (v[i]! < v[lo]!) lo = i;
        if (v[i]! > v[hi]!) hi = i;
      }
      for (const k of lo === hi ? [lo] : [Math.min(lo, hi), Math.max(lo, hi)]) path += `${path ? "L" : "M"}${x(t[k]).toFixed(1)} ${y(v[k]!).toFixed(1)}`;
    }
    return `${path}h0.01`;
  }).join("");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
      {gaps(channel, duration).map(([from, to]) => <rect key={from} x={x(from)} width={Math.max(x(to) - x(from), 2)} height={H} fill={`url(#${hatch})`} />)}
      <path d={d} fill="none" className="stroke-mint" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
});

export function extent(values: (number | null)[]): [number, number] | null {
  let min = Infinity;
  let max = -Infinity;
  for (const n of values) if (n !== null) { min = Math.min(min, n); max = Math.max(max, n); }
  return min <= max ? [min, max] : null;
}

/** Everything on the map that does not depend on the moment being shown. */
function layout({ pose, map }: Recording) {
  const xs = pose ? pose.v.flatMap((p) => (p ? [p.x] : [])) : [];
  const ys = pose ? pose.v.flatMap((p) => (p ? [p.y] : [])) : [];
  if (map) {
    const [ox, oy] = map.origin;
    xs.push(ox, ox + map.rows[0].length * map.resolution);
    ys.push(oy, oy + map.rows.length * map.resolution);
  }
  const [x0, x1] = extent(xs) ?? [0, 1];
  const [y0, y1] = extent(ys) ?? [0, 1];
  const margin = map ? 0 : Math.max(x1 - x0, y1 - y0, 0.5) * 0.12;
  const width = x1 - x0 + 2 * margin;
  const height = y1 - y0 + 2 * margin;
  return { left: x0 - margin, bottom: y0 - margin, width, height, scale: 100 / Math.max(width, height) };
}

const Static = memo(function Static({ recording }: { recording: Recording }) {
  const { left, bottom, height, scale } = layout(recording);
  const { pose, map } = recording;
  const X = (x: number) => (x - left) * scale;
  const Y = (y: number) => (bottom + height - y) * scale;
  const cells = (kind: string) => {
    if (!map) return "";
    const s = map.resolution * scale;
    const top = Y(map.origin[1] + map.rows.length * map.resolution);
    let d = "";
    map.rows.forEach((row, r) => {
      for (let c = row.indexOf(kind); c !== -1;) {
        let end = c;
        while (row[end] === kind) end++;
        d += `M${(X(map.origin[0]) + c * s).toFixed(2)} ${(top + r * s).toFixed(2)}h${((end - c) * s).toFixed(2)}v${s.toFixed(2)}h${((c - end) * s).toFixed(2)}z`;
        c = row.indexOf(kind, end);
      }
    });
    return d;
  };
  let track = "";
  if (pose) for (const [from, to] of runs(pose)) {
    let last: [number, number] | null = null;
    for (let i = from; i <= to; i++) {
      const p: [number, number] = [X(pose.v[i]!.x), Y(pose.v[i]!.y)];
      if (last && i < to && Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.15) continue;
      track += `${last ? "L" : "M"}${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
      last = p;
    }
    track += "h0.01";
  }
  return (
    <>
      <path d={cells("?")} fill="#22282c" />
      <path d={cells("#")} className="fill-ceramic" />
      <path d={track} fill="none" className="stroke-titanium" strokeWidth={0.7} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
});

export function RunMap({ recording, t }: { recording: Recording; t: number }) {
  // Kept between frames: a long recording has hundreds of thousands of samples.
  const { left, bottom, width, height, scale } = useMemo(() => layout(recording), [recording]);
  const { pose } = recording;
  const now = pose && valueAt(pose, t);
  // With no current position, the last one known is drawn as an outline.
  let known = pose && !now ? indexAt(pose.t, t) : -1;
  while (known >= 0 && !pose!.v[known]) known--;
  const last = known >= 0 ? pose!.v[known] : null;
  const p = now ?? last;
  return (
    <svg viewBox={`0 0 ${width * scale} ${height * scale}`} role="img" className="block max-h-[30rem] w-full bg-[#0d1012]"
      aria-label={now ? `Position x ${now.x.toFixed(2)}, y ${now.y.toFixed(2)} metres.` : last ? "No position data at this moment. The last known position is outlined." : "No position yet."}>
      <Static recording={recording} />
      {p && (
        <g transform={`translate(${(p.x - left) * scale} ${(bottom + height - p.y) * scale}) rotate(${p.yaw === null ? 0 : (-p.yaw * 180) / Math.PI})`} className={now ? "fill-signal stroke-signal" : "fill-none stroke-signal"} strokeWidth={0.6} strokeDasharray={now ? undefined : "1 0.8"}>
          {p.yaw === null ? <circle r={2} /> : <path d="M3.200 0L-2.200 2.200L-1.100 0L-2.200 -2.200Z" />}
        </g>
      )}
    </svg>
  );
}
