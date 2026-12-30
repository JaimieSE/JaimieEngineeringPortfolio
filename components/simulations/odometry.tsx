"use client";

import { useState } from "react";
import { Fader, Instrument } from "@/components/ui/instrument";
import { checkStep } from "@/lib/sim/odometry";
import { Key, Legend, ResetKey, ticks } from "./plot";

const DEFAULTS = { speed: 1.5, time: 1, moved: 1 };
const RECORDED = { speed: 1.5, time: 0.1, moved: 14.8 };
const round = (n: number) => Number(n.toFixed(3));
/** The filter only uses distance, so the point is always drawn in the same direction. */
const DIR = { x: 0.866, y: -0.5 };
/** SVG units. Larger on narrow screens, where the drawings shrink. */
const TEXT = "font-mono text-[19px] md:text-[14px]";
const HALO = { stroke: "#171b1f", strokeWidth: 6, strokeLinejoin: "round", paintOrder: "stroke" } as const;

interface View { bound: number; moved: number; ok: boolean }

export function OdometryDemo() {
  const [v, setV] = useState(DEFAULTS);
  const result = checkStep(v.speed, v.time, v.moved);
  const bound = result.status === "invalid" ? 0 : result.bound;
  const ok = result.status === "accepted";
  const verdict = result.status === "invalid"
    ? "Invalid input."
    : ok ? "Accepted: within the bound." : "Rejected: above the bound.";
  const view = { bound, moved: v.moved, ok };

  return (
    <Instrument
      title="Odometry plausibility filter"
      subtitle="A new position is believable only if the robot could have travelled that far in the time since the last one."
      legend={
        <Legend>
          <Key name="Previous"><circle cx={11} cy={6} r={4} className="fill-ceramic" /></Key>
          <Key name="Permissible"><circle cx={11} cy={6} r={5} className="fill-mint/15 stroke-mint" strokeWidth={1.5} /></Key>
          <Key name="Accepted report"><circle cx={11} cy={6} r={5} className="fill-signal" /></Key>
          <Key name="Rejected report"><path d="M6 1L16 11M16 1L6 11" className="stroke-signal" strokeWidth={3} /></Key>
        </Legend>
      }
      notice="The maximum speed and elapsed time are chosen for this demo and are not robot settings. It shows the documented bound, maximum speed multiplied by elapsed time, and nothing more of the original code."
      recorded="Leg odometry reported a 14.8 m jump while the Lite3 stood still, which falsely tripped the geofence. Steps were then bounded by maximum speed multiplied by elapsed time."
    >
      <div className="grid gap-3 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="panel grid min-w-0 items-center gap-x-6 gap-y-5 p-3 sm:p-4 md:grid-cols-2">
          <figure className="mx-auto w-full max-w-sm md:max-w-[24rem]">
            <PlanView {...view} label={`Plan view with the previous point at the centre, a permissible circle of radius ${round(bound)} metres and the reported point ${v.moved} metres away. ${verdict}`} />
            <figcaption className="text-xs text-muted-dark">Plan view, distance in metres. Only distance is checked, so the direction is arbitrary.</figcaption>
          </figure>
          <div className="mx-auto grid w-full max-w-sm gap-y-6 md:max-w-none">
            <figure>
              <figcaption className="mb-2 text-sm">Close-up of the permissible region</figcaption>
              <CloseUp {...view} />
            </figure>
            <figure>
              <figcaption className="mb-2 text-sm">Bound against reported distance</figcaption>
              <Compare {...view} />
            </figure>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-1.5 border border-[#465057] bg-[#0c0f11] px-3 py-3 font-mono text-sm text-mint tabular-nums sm:px-4 md:col-span-2">
            <p>{v.speed} m/s × {v.time} s = {round(bound)} m</p>
            <p>{v.moved} m {ok ? "≤" : ">"} {round(bound)} m</p>
            <p aria-live="polite" className={`flex items-center gap-2.5 font-body font-medium md:ml-auto ${ok ? "text-mint" : "text-signal"}`}>
              <svg viewBox="0 0 16 16" width={16} height={16} className="shrink-0" aria-hidden="true">
                {ok ? <circle cx={8} cy={8} r={5} fill="currentColor" /> : <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth={2.6} />}
              </svg>
              {verdict}
            </p>
          </div>
        </div>

        <div className="panel grid content-between gap-y-5 p-4 sm:p-5">
          <div className="grid gap-y-2">
            <h4 className="mb-3 font-display text-lg font-medium">Inputs</h4>
            <Fader id="odo-speed" label="Assumed maximum speed" unit="m/s" min={0} max={5} step={0.1} digits={1} value={v.speed} onChange={(speed) => setV({ ...v, speed })} />
            <Fader id="odo-time" label="Elapsed time" unit="s" min={0} max={2} step={0.05} value={v.time} onChange={(time) => setV({ ...v, time })} />
            <Fader id="odo-moved" label="Reported displacement" unit="m" min={0} max={20} step={0.1} digits={1} value={v.moved} onChange={(moved) => setV({ ...v, moved })} />
          </div>
          <div className="grid gap-3 border-t border-[#323a40] pt-5 sm:grid-cols-2 xl:grid-cols-1">
            <button type="button" className="key key-primary" onClick={() => setV(RECORDED)}>Load the 14.8 m jump</button>
            <ResetKey onClick={() => setV(DEFAULTS)} />
          </div>
        </div>
      </div>
    </Instrument>
  );
}

function Reported({ x, y, ok }: { x: number; y: number; ok: boolean }) {
  return ok
    ? <circle cx={x} cy={y} r={7} className="fill-signal" />
    : <path d={`M${x - 8} ${y - 8}l16 16m0 -16l-16 16`} className="stroke-signal" strokeWidth={4} />;
}

/** Everything to one scale, which adapts so the farthest of the bound and the reported point always fits. */
function PlanView({ bound, moved, ok, label }: View & { label: string }) {
  const max = Math.max(bound, moved, 0.1) * 1.14;
  const scale = 190 / max;
  const x = 200 + moved * scale * DIR.x;
  const y = 200 + moved * scale * DIR.y;
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={label} className="block w-full">
      <circle cx={200} cy={200} r={190} fill="#0d1012" stroke="#465057" />
      <path d="M10 200H390M200 10V390" stroke="#465057" />
      {ticks(max, 4).slice(1).map((m) => <circle key={m} cx={200} cy={200} r={m * scale} fill="none" stroke="#465057" />)}
      <circle cx={200} cy={200} r={bound * scale} className="fill-mint/15 stroke-mint" strokeWidth={2} />
      {ticks(max, 4).slice(1).map((m) => (
        <text key={m} x={200} y={200 + m * scale} dy="0.35em" textAnchor="middle" className={`fill-ceramic ${TEXT}`} {...HALO} stroke="#0d1012">{m} m</text>
      ))}
      <path d={`M200 200L${x} ${y}`} className="stroke-signal" strokeWidth={2} strokeDasharray="6 4" />
      <circle cx={200} cy={200} r={4.5} className="fill-ceramic" />
      <Reported {...{ x, y, ok }} />
      <text x={Math.min(x, 345)} y={y - 18} textAnchor="middle" className={`fill-signal ${TEXT}`} {...HALO} stroke="#0d1012">{moved} m</text>
    </svg>
  );
}

/** The permissible circle at a fixed drawn size, so a 0.15 m bound stays readable beside a 14.8 m jump. */
function CloseUp({ bound, moved, ok }: View) {
  const R = 68;
  const cx = 170;
  const cy = 88;
  const reach = bound > 0 ? (moved / bound) * R : Infinity;
  const inside = moved === 0 ? 0 : reach;
  const x = cx + inside * DIR.x;
  const y = cy + inside * DIR.y;
  const visible = y > 12;
  const edge = Math.min(inside, 400);
  return (
    <svg viewBox="0 0 400 176" role="img" className="block w-full" aria-label={`The permissible circle enlarged, radius ${round(bound)} metres. The reported point is ${visible ? (ok ? "inside it" : "just outside it") : "far outside this view"}.`}>
      <rect x={0.5} y={0.5} width={399} height={175} fill="#0d1012" stroke="#465057" />
      <path d={`M0 ${cy}H400M${cx} 0V176`} stroke="#293136" />
      {bound > 0 && <circle cx={cx} cy={cy} r={R} className="fill-mint/15 stroke-mint" strokeWidth={2} />}
      {moved > 0 && <path d={`M${cx} ${cy}L${cx + edge * DIR.x} ${cy + edge * DIR.y}`} className="stroke-signal" strokeWidth={2} strokeDasharray="6 4" />}
      {bound > 0 && <path d={`M${cx} ${cy}L${cx - R * DIR.x} ${cy - R * DIR.y}`} className="stroke-mint" strokeWidth={1.5} />}
      <circle cx={cx} cy={cy} r={4.5} className="fill-ceramic" />
      {visible && <Reported {...{ x, y, ok }} />}
      <text x={14} y={164} className={`fill-mint ${TEXT}`} {...HALO} stroke="#0d1012">r = {round(bound)} m</text>
      {!visible && <text x={388} y={126} textAnchor="end" className={`fill-signal ${TEXT}`} {...HALO} stroke="#0d1012"><tspan>{moved} m,</tspan><tspan x={388} dy="1.3em">off this view</tspan></text>}
    </svg>
  );
}

function Compare({ bound, moved }: View) {
  // Headroom for the value written after the longest bar.
  const max = Math.max(bound, moved, 0.1) * 1.36;
  const x0 = 100;
  const scale = 288 / max;
  const rows = [
    { name: "Bound", value: bound, y: 8, fill: "fill-mint" },
    { name: "Reported", value: moved, y: 46, fill: "fill-signal" },
  ];
  return (
    <svg viewBox="0 0 400 140" role="img" className="block w-full" aria-label={`Bar comparison: bound ${round(bound)} metres, reported ${moved} metres.`}>
      {ticks(max, 5).map((m) => (
        <g key={m}>
          <path d={`M${x0 + m * scale} 0V88`} stroke="#3a4349" />
          <text x={x0 + m * scale} y={106} textAnchor="middle" className={`fill-ceramic ${TEXT}`}>{m}</text>
        </g>
      ))}
      {rows.map(({ name, value, y, fill }) => {
        const end = x0 + value * scale;
        return (
          <g key={name}>
            <text x={0} y={y + 14} dy="0.35em" className={`fill-ceramic ${TEXT}`}>{name}</text>
            <rect x={x0} y={y} width={value * scale} height={28} className={fill} />
            {name === "Reported" && <path d={`M${x0 + bound * scale} 36V88`} stroke="#8accb5" strokeWidth={2} strokeDasharray="5 3" />}
            <text x={end + 10} y={y + 14} dy="0.35em" className={`fill-ceramic ${TEXT}`} {...HALO}>{round(value)} m</text>
          </g>
        );
      })}
      <path d={`M${x0} 0V88H392`} fill="none" stroke="#c9cec9" />
      <text x={(x0 + 392) / 2} y={134} textAnchor="middle" className={`fill-ceramic ${TEXT}`}>Distance (m)</text>
    </svg>
  );
}
