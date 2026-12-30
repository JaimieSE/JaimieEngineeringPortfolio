"use client";

import { useState } from "react";
import { DemoFrame, Range } from "@/components/ui/demo-frame";
import { checkStep } from "@/lib/sim/odometry";

const DEFAULTS = { speed: 1.5, time: 1, moved: 1 };
const RECORDED = { speed: 1.5, time: 0.1, moved: 14.8 };
const round = (n: number) => Number(n.toFixed(3));

export function OdometryDemo() {
  const [v, setV] = useState(DEFAULTS);
  const result = checkStep(v.speed, v.time, v.moved);
  const bound = result.status === "invalid" ? 0 : result.bound;
  const ok = result.status === "accepted";
  const scale = 130 / Math.max(bound, v.moved, 0.1);
  const px = 160 + v.moved * scale * 0.866;
  const py = 160 - v.moved * scale * 0.5;
  const verdict = result.status === "invalid"
    ? "Invalid input."
    : ok ? "Accepted: within the bound." : "Rejected: above the bound.";

  return (
    <DemoFrame
      title="Odometry plausibility filter"
      intro="A new position is believable only if the robot could have travelled that far in the time since the last one."
      notice="The maximum speed and elapsed time are chosen for this demo and are not robot settings. It shows the documented bound, maximum speed multiplied by elapsed time, and nothing more of the original code."
      recorded="Leg odometry reported a 14.8 m jump while the Lite3 stood still, which falsely tripped the geofence. Steps were then bounded by maximum speed multiplied by elapsed time."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <Range id="odo-speed" label="Assumed maximum speed" unit="m/s" min={0} max={5} step={0.1} value={v.speed} onChange={(speed) => setV({ ...v, speed })} />
          <Range id="odo-time" label="Elapsed time" unit="s" min={0} max={2} step={0.05} value={v.time} onChange={(time) => setV({ ...v, time })} />
          <Range id="odo-moved" label="Reported displacement" unit="m" min={0} max={20} step={0.1} value={v.moved} onChange={(moved) => setV({ ...v, moved })} />
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={() => setV(RECORDED)}>Load the 14.8 m jump</button>
            <button type="button" className="btn" onClick={() => setV(DEFAULTS)}>Reset</button>
          </div>
        </div>
        <div>
          <svg viewBox="0 0 320 320" role="img" className="w-full max-w-sm" aria-label={`Previous point at the centre, permissible circle of radius ${round(bound)} metres, reported point ${v.moved} metres away. ${verdict}`}>
            <circle cx={160} cy={160} r={bound * scale} className="fill-mint/15 stroke-mint" strokeWidth={2} />
            <line x1={160} y1={160} x2={px} y2={py} className="stroke-signal" strokeWidth={2} strokeDasharray="6 4" />
            <circle cx={160} cy={160} r={5} className="fill-ceramic" />
            {ok
              ? <circle cx={px} cy={py} r={8} className="fill-signal" />
              : <path d={`M${px - 8} ${py - 8}l16 16m0 -16l-16 16`} className="stroke-signal" strokeWidth={4} />}
          </svg>
          <p className="text-sm text-muted-dark">White dot: previous point. Mint circle: permissible region. Orange: reported point, a dot when accepted and a cross when rejected.</p>
          <p className="mt-3 font-mono text-sm">{v.speed} m/s × {v.time} s = {round(bound)} m</p>
          <p className="font-mono text-sm">{v.moved} m {ok ? "≤" : ">"} {round(bound)} m</p>
          <p aria-live="polite" className={`mt-2 font-medium ${ok ? "text-mint" : "text-signal"}`}>{verdict}</p>
        </div>
      </div>
    </DemoFrame>
  );
}
