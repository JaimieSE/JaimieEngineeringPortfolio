"use client";

import { useEffect, useRef, useState } from "react";
import { DemoFrame, Range } from "@/components/ui/demo-frame";
import { between, cableLengths, type Point } from "@/lib/sim/winch";

const START: Point = { x: 0.5, y: 0.5 };
const A: Point = { x: 0.2, y: 0.8 };
const B: Point = { x: 0.8, y: 0.3 };
const round = (n: number) => Math.round(n * 100) / 100;
const at = (n: number) => 20 + n * 300;

export function DallegsDemo() {
  const [point, setPoint] = useState(START);
  const [moving, setMoving] = useState(false);
  const frame = useRef(0);
  const towardB = useRef(false);
  const { left, right } = cableLengths(point);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function place(next: Point) {
    cancelAnimationFrame(frame.current);
    setMoving(false);
    setPoint(next);
  }

  function move() {
    towardB.current = !towardB.current;
    const goal = towardB.current ? B : A;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return place(goal);
    cancelAnimationFrame(frame.current);
    setMoving(true);
    const from = point;
    let started: number | undefined;
    const tick = (now: number) => {
      started ??= now;
      const t = Math.min(1, (now - started) / 1500);
      const next = between(from, goal, t);
      setPoint({ x: round(next.x), y: round(next.y) });
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else setMoving(false);
    };
    frame.current = requestAnimationFrame(tick);
  }

  return (
    <DemoFrame
      title="DalLegs cable geometry"
      intro="In this simplified model, two winches at the top corners of a 1 m square wall set the target position by changing the two cable lengths. The origin is the upper-left corner, x runs right and y runs down."
      notice="Geometry only, with straight cables between two points. It ignores sag, stretch, winch drum geometry, load, friction and calibration, so it is not a validated model or the machine's G-code mapping."
      recorded="The team crossed a 1 × 1 m test wall in 15 s under operator control. The motors were undersized."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <Range id="dal-x" label="Target x (from left)" unit="m" min={0} max={1} step={0.01} value={point.x} onChange={(x) => place({ ...point, x })} />
          <Range id="dal-y" label="Target y (from top)" unit="m" min={0} max={1} step={0.01} value={point.y} onChange={(y) => place({ ...point, y })} />
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={move}>Move between points</button>
            <button type="button" className="btn" onClick={() => { towardB.current = false; place(START); }}>Reset</button>
          </div>
        </div>
        <div>
          <svg viewBox="0 0 340 340" role="img" className="w-full max-w-sm" aria-label={`Square wall with anchors at both top corners and a cable from each to the target. Left cable ${left.toFixed(2)} metres, right cable ${right.toFixed(2)} metres.`}>
            <rect x={20} y={20} width={300} height={300} className="fill-carbon-soft stroke-titanium" />
            <path d={`M${at(0)} ${at(0)}L${at(point.x)} ${at(point.y)}L${at(1)} ${at(0)}`} fill="none" className="stroke-mint" strokeWidth={3} />
            <rect x={at(0) - 8} y={at(0) - 8} width={16} height={16} className="fill-ceramic" />
            <rect x={at(1) - 8} y={at(0) - 8} width={16} height={16} className="fill-ceramic" />
            <circle cx={at(point.x)} cy={at(point.y)} r={11} className="fill-signal" />
          </svg>
          <p className="mt-3 text-sm">Left cable <span className="font-mono text-mint">{left.toFixed(2)} m</span></p>
          <p className="text-sm">Right cable <span className="font-mono text-mint">{right.toFixed(2)} m</span></p>
          <p aria-live="polite" className="sr-only">
            {moving ? "Target moving." : `Target at x ${point.x} m, y ${point.y} m. Left cable ${left.toFixed(2)} m, right cable ${right.toFixed(2)} m.`}
          </p>
        </div>
      </div>
    </DemoFrame>
  );
}
