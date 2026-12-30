"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Fader, Instrument, Readout } from "@/components/ui/instrument";
import { Cable, Carriage, HardwareDefs, Pulley, PulleyMount, Winch } from "@/components/simulations/dallegs-hardware";
import { between, cableLengths, type Point } from "@/lib/sim/winch";

const START: Point = { x: 0.5, y: 0.5 };
const A: Point = { x: 0.2, y: 0.8 };
const B: Point = { x: 0.8, y: 0.3 };
const TRAVEL_MS = 2200;
const round = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const ease = (t: number) => t * t * (3 - 2 * t);
const same = (a: Point, b: Point) => round(a.x) === round(b.x) && round(a.y) === round(b.y);
const metres = (n: number) => `${n.toFixed(2)} m`;

type Phase = "idle" | "dragging" | "moving" | "paused";
interface Motion { from: Point; goal: Point; elapsed: number }

/** Drawing layouts in SVG units. `wall` is the length of 1 m; `part` scales the hardware on the wall. */
const WIDE = {
  view: "0 0 900 460", x0: 286, y0: 84, wall: 328, font: 15, part: 1,
  winch: { dx: 178, dy: -9, sx: 1.12, sy: 1.12 }, tick: 36, xTick: 43, dimTop: 48, dimSide: 58,
};
const NARROW: typeof WIDE = {
  view: "0 0 310 328", x0: 60, y0: 92, wall: 190, font: 13, part: 0.62,
  winch: { dx: 37, dy: -36, sx: 0.4, sy: -0.4 }, tick: 21, xTick: 32, dimTop: 34, dimSide: 34,
};

export function DallegsDemo() {
  const [point, setPoint] = useState(START);
  const [phase, setPhase] = useState<Phase>("idle");
  const [trail, setTrail] = useState<Point[]>([]);
  const frame = useRef(0);
  const motion = useRef<Motion | null>(null);
  const towardB = useRef(false);

  const shown = { x: round(point.x), y: round(point.y) };
  const { left, right } = cableLengths(shown);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function halt() {
    cancelAnimationFrame(frame.current);
    motion.current = null;
  }

  function place(next: Point) {
    halt();
    setPhase("idle");
    setTrail([]);
    setPoint(next);
  }

  function drag(next: Point | null) {
    if (!next) return setPhase("idle");
    if (phase !== "dragging") {
      halt();
      setTrail([]);
      setPhase("dragging");
    }
    setPoint(next);
    setTrail((path) => extend(path, next));
  }

  function run() {
    let last: number | undefined;
    const tick = (now: number) => {
      const m = motion.current;
      if (!m) return;
      m.elapsed += now - (last ?? now);
      last = now;
      const t = Math.min(1, m.elapsed / TRAVEL_MS);
      const next = t < 1 ? between(m.from, m.goal, ease(t)) : m.goal;
      setPoint(next);
      setTrail((path) => extend(path, next));
      if (t < 1) {
        frame.current = requestAnimationFrame(tick);
      } else {
        motion.current = null;
        setPhase("idle");
      }
    };
    setPhase("moving");
    frame.current = requestAnimationFrame(tick);
  }

  function move() {
    if (phase === "moving") {
      cancelAnimationFrame(frame.current);
      return setPhase("paused");
    }
    if (phase === "paused" && motion.current) return run();
    towardB.current = !towardB.current;
    if (same(point, towardB.current ? B : A)) towardB.current = !towardB.current;
    const goal = towardB.current ? B : A;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return place(goal);
    cancelAnimationFrame(frame.current);
    motion.current = { from: point, goal, elapsed: 0 };
    setTrail([]);
    run();
  }

  const action = { idle: "Move", dragging: "Move", moving: "Pause", paused: "Resume" }[phase];
  const plot = {
    point, trail, onDrag: drag,
    label: `Square 1 metre wall with its origin at the upper left. Cables run from a winch at each top corner to a carriage at x ${metres(shown.x)}, y ${metres(shown.y)}. Left cable ${metres(left)}, right cable ${metres(right)}.`,
  };

  return (
    <Instrument
      title="DalLegs cable geometry"
      subtitle="Two winches position a carriage on a 1 m square wall by changing two cable lengths."
      legend={
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-dark">
          <Key name="Cable"><path d="M0 6H22" className="stroke-signal" strokeWidth={3} /></Key>
          <Key name="Target"><path d="M0 6H22" className="stroke-ceramic" strokeWidth={1.5} strokeDasharray="4 3" /></Key>
          <Key name="Recent path"><path d="M2 6H22" className="stroke-mint" strokeWidth={4} strokeLinecap="round" strokeDasharray="0 6" /></Key>
          <Key name="Move points"><Spot /></Key>
        </ul>
      }
      notice="Generic hardware, not the actual robot or its CAD. Straight cables between two points: no sag, stretch, drum geometry, load, friction or calibration, so it is not a validated model or the machine's G-code mapping."
      recorded="The team crossed a 1 × 1 m test wall in 15 s under operator control. The motors were undersized."
    >
      <div className="grid gap-3 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="panel relative min-w-0">
          <Plot {...plot} id="dal-wide" layout={WIDE} className="hidden md:block" />
          <Plot {...plot} id="dal-narrow" layout={NARROW} className="mx-auto max-w-md md:hidden" />
          <p className="px-3 pb-2.5 text-xs text-muted-dark md:absolute md:bottom-0 md:left-1">Illustrative hardware</p>
        </div>

        <div className="panel grid content-between gap-y-5 p-4 sm:grid-cols-2 sm:gap-x-10 sm:p-5 xl:grid-cols-1">
          <div>
            <h4 className="mb-3 font-display text-lg font-medium">Target position</h4>
            <Fader id="dal-x" label="x, from left" unit="m" min={0} max={1} step={0.01} value={shown.x} onChange={(x) => place({ ...shown, x })} />
            <div className="h-2" />
            <Fader id="dal-y" label="y, from top" unit="m" min={0} max={1} step={0.01} value={shown.y} onChange={(y) => place({ ...shown, y })} />
            <p className="mt-1 text-sm text-muted-dark">Or drag the carriage on the wall.</p>
          </div>
          <div className="border-[#323a40] max-sm:border-t max-sm:pt-5 xl:border-t xl:pt-5">
            <h4 className="mb-3 font-display text-lg font-medium">Cable lengths</h4>
            <dl className="grid grid-cols-[1fr_auto] items-center gap-y-2.5 text-sm">
              <dt>Left cable</dt><dd className="grid"><Readout>{metres(left)}</Readout></dd>
              <dt>Right cable</dt><dd className="grid"><Readout>{metres(right)}</Readout></dd>
            </dl>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-[#323a40] pt-5 sm:col-span-2 xl:col-span-1">
            <button type="button" className="key key-primary" onClick={move}>
              <svg viewBox="0 0 16 16" width={14} height={14} fill="currentColor" aria-hidden="true">
                <path d={phase === "moving" ? "M3 2H6.500V14H3ZM9.5 2H13V14H9.500Z" : "M3 1.500L14 8L3 14.500Z"} />
              </svg>
              {action}
            </button>
            <button type="button" className="key" onClick={() => { towardB.current = false; place(START); }}>
              <svg viewBox="0 0 16 16" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true">
                <path d="M13.5 8.500A5.5 5.5 0 1 1 11.6 4.300M12.2 1.200V4.800H8.6" />
              </svg>
              Reset
            </button>
          </div>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {phase === "moving" || phase === "dragging"
          ? "Target moving."
          : `${phase === "paused" ? "Paused. " : ""}Target at x ${shown.x} m, y ${shown.y} m. Left cable ${metres(left)}, right cable ${metres(right)}.`}
      </p>
    </Instrument>
  );
}

/** Keep evenly spaced samples of the latest stretch of travel. */
function extend(path: Point[], next: Point) {
  const last = path.at(-1);
  if (last && Math.hypot(next.x - last.x, next.y - last.y) < 0.022) return path;
  return [...path, next].slice(-40);
}

function Key({ name, children }: { name: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <svg viewBox="0 0 22 12" width={22} height={12} fill="none" aria-hidden="true">{children}</svg>
      {name}
    </li>
  );
}

function Spot({ x = 11, y = 6 }: { x?: number; y?: number }) {
  return <path d={`M${x - 5} ${y}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M${x - 1.5} ${y}h3M${x} ${y - 1.5}v3`} fill="none" stroke="#a9b2b5" strokeWidth={1.2} />;
}

function Plot({ id, layout, point, trail, label, onDrag, className }: {
  id: string;
  layout: typeof WIDE;
  point: Point;
  trail: Point[];
  label: string;
  onDrag: (next: Point | null) => void;
  className: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const grab = useRef<Point | null>(null);
  const { x0, y0, wall, font, part, winch, tick, xTick, dimTop, dimSide } = layout;
  const x1 = x0 + wall;
  const y1 = y0 + wall;
  const px = x0 + point.x * wall;
  const py = y0 + point.y * wall;
  const lengths = cableLengths(point);

  const sides = ([
    { key: "left", ax: x0, dir: 1, metresLong: lengths.left },
    { key: "right", ax: x1, dir: -1, metresLong: lengths.right },
  ] as const).map((s) => {
    const span = s.metresLong * wall;
    const ux = span ? (px - s.ax) / span : 0;
    const uy = span ? (py - y0) / span : 0;
    return { ...s, span, ux, uy, turn: s.metresLong / 0.045, degrees: (Math.atan2(uy, ux) * 180) / Math.PI };
  });

  function locate(e: PointerEvent): Point {
    const m = svg.current!.getScreenCTM()!.inverse();
    return { x: (m.a * e.clientX + m.e - x0) / wall, y: (m.d * e.clientY + m.f - y0) / wall };
  }
  function release() {
    if (!grab.current) return;
    grab.current = null;
    onDrag(null);
  }

  // Coordinate callout sits below the carriage on the roomier side, and beside it near the bottom edge.
  const char = font * 0.6;
  const box = { w: char * 8 + 14, h: font * 2 + 14 };
  const flip = point.x > 0.6;
  const reach = 25 * part;
  const boxX = flip ? px - reach - 13 - box.w : px + reach + 13;
  const boxY = Math.min(py + reach + 6, y1 + 12 - box.h);
  const text = { fontSize: font, className: "fill-ceramic font-mono" };
  const halo = { stroke: "#12161a", strokeWidth: 8, strokeLinejoin: "round", paintOrder: "stroke" } as const;
  const tenths = Array.from({ length: 11 }, (_, i) => i);

  return (
    <svg ref={svg} viewBox={layout.view} role="img" aria-label={label} className={`w-full select-none ${className}`}>
      <HardwareDefs id={id} />
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor="#1a2024" /><stop offset={1} stopColor="#0d1012" />
        </linearGradient>
        <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX={9.5} refY={5} markerWidth={9} markerHeight={9} markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M0 1.500L10 5L0 8.500Z" fill="#f2f1eb" />
        </marker>
      </defs>

      {/* Calibrated wall */}
      <rect x={x0} y={y0} width={wall} height={wall} fill={`url(#${id}-wall)`} />
      {tenths.map((i) => {
        const o = (i / 10) * wall;
        const major = i % 2 === 0;
        return (
          <g key={i}>
            <path d={`M${x0 + o} ${y0}V${y1}M${x0} ${y0 + o}H${x1}`} stroke={major ? "#465057" : "#293136"} strokeWidth={major ? 1 : 0.8} />
            <path d={`M${x0 + o} ${y1}v${major ? 8 : 4}M${x0} ${y0 + o}h${major ? -8 : -4}`} stroke="#c9cec9" />
            {major && <>
              <text x={x0 + o} y={y1 + xTick} textAnchor="middle" {...text}>{(i / 10).toFixed(1)}</text>
              <text x={x0 - tick} y={y0 + o + font * 0.35} textAnchor="end" {...text}>{(i / 10).toFixed(1)}</text>
            </>}
          </g>
        );
      })}
      <rect x={x0} y={y0} width={wall} height={wall} fill="none" stroke="#c9cec9" strokeWidth={1.4} />

      {/* Overall dimensions */}
      <g stroke="#f2f1eb" strokeWidth={1}>
        <path d={`M${x0} ${y0 - dimTop - 6}V${y0 - 18 * part}M${x1} ${y0 - dimTop - 6}V${y0 - 18 * part}M${x1 + 26 * part} ${y0}H${x1 + dimSide + 6}M${x1 + 6} ${y1}H${x1 + dimSide + 6}`} opacity={0.4} />
        <path d={`M${x0} ${y0 - dimTop}H${x1}`} markerStart={`url(#${id}-arrow)`} markerEnd={`url(#${id}-arrow)`} />
        <path d={`M${x1 + dimSide} ${y0}V${y1}`} markerStart={`url(#${id}-arrow)`} markerEnd={`url(#${id}-arrow)`} />
      </g>
      <text x={x0 + wall / 2} y={y0 - dimTop + font * 0.35} textAnchor="middle" {...text} {...halo} strokeWidth={14}>1.00 m</text>
      <text transform={`translate(${x1 + dimSide} ${y0 + wall / 2}) rotate(90)`} y={font * 0.35} textAnchor="middle" {...text} {...halo} strokeWidth={14}>1.00 m</text>

      <AxisNames {...{ id, x0, x1, y1, font, tick, xTick }} />

      {[A, B].map((p) => <Spot key={p.x} x={x0 + p.x * wall} y={y0 + p.y * wall} />)}

      {/* Target crosshair with a pointer on each axis */}
      <path d={`M${x0} ${py}H${x1}M${px} ${y0}V${y1}`} stroke="#f2f1eb" strokeWidth={1.1} strokeDasharray="6 5" opacity={0.75} />
      <path d={`M${x0} ${py}l-9 -5v10ZM${px} ${y1}l-5 9h10Z`} className="fill-mint" />

      {trail.map((p, i) => (
        <circle key={i} cx={x0 + p.x * wall} cy={y0 + p.y * wall} r={1.5 + (i / trail.length)} className="fill-mint" opacity={0.4 + (i / trail.length) * 0.6} />
      ))}

      {/* Winches, guide pulleys and cables */}
      {sides.map((s) => (
        <g key={s.key}>
          <g transform={`translate(${s.ax - s.dir * winch.dx} ${y0 + winch.dy}) scale(${s.dir * winch.sx} ${winch.sy})`}><Winch id={id} turn={s.turn} /></g>
          <g transform={`translate(${s.ax} ${y0}) scale(${s.dir * part} ${part})`}><PulleyMount id={id} /></g>
          <Cable d={`M${s.ax - s.dir * (winch.dx + 28 * winch.sx)} ${y0 + winch.dy - 14 * winch.sx}q${s.dir * 14 * winch.sx} ${11 * winch.sx} ${s.dir * 28 * winch.sx} ${14 * winch.sx}L${s.ax - s.dir * 3} ${y0 - 9 * part}`} feed={-s.span} width={4 * Math.sqrt(part)} />
        </g>
      ))}
      {sides.map((s) => s.span > 0 && <Cable key={s.key} d={`M${s.ax} ${y0}L${px} ${py}`} feed={-s.span} width={4 * Math.sqrt(part)} />)}
      {sides.map((s) => (
        <g key={s.key} transform={`translate(${s.ax} ${y0}) scale(${part})`}><Pulley id={id} turn={s.dir * s.turn} /></g>
      ))}

      <CableLabels {...{ sides, layout, halo, text, char }} />

      {/* Coordinate callout */}
      <g>
        <path d={`M${px} ${py}L${flip ? boxX + box.w : boxX} ${boxY + box.h / 2}`} stroke="#8accb5" strokeWidth={1} />
        <rect x={boxX} y={boxY} width={box.w} height={box.h} rx={2} fill="#0c0f11" stroke="#8accb5" strokeOpacity={0.7} />
        <text x={boxX + 7} y={boxY + font + 3} fontSize={font} className="fill-mint font-mono">x {metres(point.x)}</text>
        <text x={boxX + 7} y={boxY + font * 2 + 6} fontSize={font} className="fill-mint font-mono">y {metres(point.y)}</text>
      </g>

      {/* Carriage: the only part that takes the pointer, so the page still scrolls from the rest of the plot */}
      <g
        transform={`translate(${px} ${py}) scale(${part})`}
        className="cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = locate(e);
          grab.current = { x: point.x - p.x, y: point.y - p.y };
          onDrag(point);
        }}
        onPointerMove={(e) => {
          if (!grab.current) return;
          const p = locate(e);
          onDrag({ x: round(clamp(p.x + grab.current.x)), y: round(clamp(p.y + grab.current.y)) });
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <circle r={26 / part} fill="transparent" />
        <Carriage id={id} links={sides.map((s) => ({ angle: s.degrees + 180, reach: Math.min(38, s.span / part) }))} />
      </g>
    </svg>
  );
}

/** Axis names with an arrow showing the positive direction: x to the right, y down. */
function AxisNames({ id, x0, x1, y1, font, tick, xTick }: { id: string; x0: number; x1: number; y1: number; font: number; tick: number; xTick: number }) {
  const small = font < 14;
  const xAt = x1 + (small ? 18 : 28);
  const yAt = y1 + (small ? 18 : 24);
  const w = font * 3;
  return (
    <g fontSize={font} className="fill-ceramic font-mono" stroke="none">
      <text x={xAt} y={y1 + xTick}>x (m)</text>
      <path d={`M${xAt} ${y1 + xTick - font - 1}h${w}`} stroke="#f2f1eb" markerEnd={`url(#${id}-arrow)`} />
      <text x={x0 - tick - 12} y={yAt + font * 0.6} textAnchor="end">{small ? "y" : "y (m)"}</text>
      <path d={`M${x0 - tick - 4} ${yAt - font * 0.6}v${font * 1.6}`} stroke="#f2f1eb" markerEnd={`url(#${id}-arrow)`} />
    </g>
  );
}

/** Lengths written along the upper side of each cable. A cable too short to carry its label shows it beside the winch, or only in the panel on narrow screens. */
function CableLabels({ sides, layout, halo, text, char }: {
  sides: { key: string; ax: number; dir: number; metresLong: number; span: number; ux: number; uy: number; degrees: number }[];
  layout: typeof WIDE;
  halo: object;
  text: object;
  char: number;
}) {
  const near = 17 * layout.part;
  const far = 40 * layout.part;
  return sides.map((s) => {
    const label = metres(s.metresLong);
    if (s.span < label.length * char + near + far) {
      return layout === WIDE && <text key={s.key} x={s.ax - s.dir * 66} y={layout.y0 - 22} textAnchor="middle" {...text}>{label}</text>;
    }
    const along = (near + s.span - far) / 2;
    const angle = s.dir === 1 ? s.degrees : s.degrees - 180;
    return (
      <text key={s.key} transform={`translate(${s.ax + s.ux * along} ${layout.y0 + s.uy * along}) rotate(${angle})`} y={-11} textAnchor="middle" {...text} {...halo}>{label}</text>
    );
  });
}
