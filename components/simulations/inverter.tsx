"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { DemoFrame, Range } from "@/components/ui/demo-frame";
import { CARRIER_HZ, carrier, gates, MAX_HZ, MIN_HZ, reference, vfRatio } from "@/lib/sim/inverter";

const QUERY = "(prefers-reduced-motion: reduce)";
function subscribe(notify: () => void) {
  const media = matchMedia(QUERY);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

const WIDTH = 600;
const ZOOM_S = 3 / CARRIER_HZ;

function trace(from: number, span: number, y: (t: number) => number) {
  let d = "";
  for (let i = 0; i <= WIDTH; i++) d += `${i ? "L" : "M"}${i} ${y(from + (span * i) / WIDTH).toFixed(1)}`;
  return d;
}

export function InverterDemo() {
  const [hz, setHz] = useState(50);
  const [cursor, setCursor] = useState(25);
  const [choice, setChoice] = useState<boolean | null>(null);
  const reduced = useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => true);
  const running = choice ?? !reduced;

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last: number | undefined;
    // One fundamental period takes 12 s on screen.
    const tick = (now: number) => {
      const elapsed = now - (last ?? now);
      last = now;
      setCursor((c) => (c + elapsed / 120) % 100);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const period = 1 / hz;
  const t = (cursor / 100) * period;
  const from = t - ZOOM_S / 2;
  const now = gates(t, hz);
  const state = now.high ? "High side on, low side off." : now.low ? "Low side on, high side off." : "Both off (dead time).";
  const ratio = vfRatio(hz).toFixed(2);
  const wave = (v: number) => 80 - v * 70;

  return (
    <DemoFrame
      title="Inverter waveform explorer"
      intro="A sine reference at the fundamental frequency is compared with a much faster triangle carrier to make two complementary gate signals."
      notice={`Educational drawing, not the controller code, a scope capture or evidence of safe operation. The ${CARRIER_HZ} Hz carrier and all amplitudes are chosen for this demo. The documented 5% dead time does not say what it is a percentage of, so the gap is drawn as 5% of a carrier period, only so that it can be seen.`}
      recorded="A solo, hand-soldered inverter driven by Python and pigpio PWM on a Raspberry Pi, with V/f control over 10 to 60 Hz and 5% dead time."
    >
      <p className="mb-5 border-2 border-signal p-3 font-medium">Not verified on an oscilloscope. These waveforms are not measurements.</p>
      <div className="space-y-3">
        <Range id="inv-hz" label="Fundamental frequency" unit="Hz" min={MIN_HZ} max={MAX_HZ} step={1} value={hz} onChange={setHz} />
        <Range id="inv-cursor" label="Inspect position in one period" unit="%" min={0} max={100} step={0.5} value={Math.round(cursor * 2) / 2} onChange={(c) => { setChoice(false); setCursor(c); }} />
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn" onClick={() => setChoice(!running)}>{running ? "Pause" : "Resume"}</button>
          <button type="button" className="btn" onClick={() => { setHz(50); setCursor(25); setChoice(false); }}>Reset</button>
        </div>
      </div>

      <p className="mt-6 text-sm">Reference (mint, <span className="font-mono">{hz} Hz</span> fundamental) and carrier (grey, <span className="font-mono">{CARRIER_HZ} Hz</span>, illustrative) over one period of <span className="font-mono">{(period * 1000).toFixed(1)} ms</span></p>
      <svg viewBox={`0 0 ${WIDTH} 160`} role="img" className="w-full" aria-label={`Sine reference at ${hz} hertz over a triangle carrier at ${CARRIER_HZ} hertz, with the inspection cursor at ${Math.round(cursor)} percent of the period.`}>
        <path d={trace(0, period, (s) => wave(carrier(s)))} fill="none" className="stroke-titanium" />
        <path d={trace(0, period, (s) => wave(reference(s, hz)))} fill="none" className="stroke-mint" strokeWidth={3} />
        <rect x={((cursor / 100) - ZOOM_S / period / 2) * WIDTH} y={0} width={(ZOOM_S / period) * WIDTH} height={160} className="fill-signal/15" />
        <line x1={cursor * 6} x2={cursor * 6} y1={0} y2={160} className="stroke-signal" strokeWidth={3} />
      </svg>

      <p className="mt-4 text-sm">Gate signals, zoomed to the shaded window of 3 carrier periods. High side is the upper trace, low side the lower. A raised trace means on.</p>
      <svg viewBox={`0 0 ${WIDTH} 110`} role="img" className="w-full" aria-label={`Complementary high side and low side gate signals with a gap where both are off at each change. At the cursor: ${state}`}>
        <path d={trace(from, ZOOM_S, (s) => (gates(s, hz).high ? 8 : 45))} fill="none" className="stroke-mint" strokeWidth={3} />
        <path d={trace(from, ZOOM_S, (s) => (gates(s, hz).low ? 65 : 102))} fill="none" className="stroke-ceramic" strokeWidth={3} />
        <line x1={WIDTH / 2} x2={WIDTH / 2} y1={0} y2={110} className="stroke-signal" strokeWidth={2} />
      </svg>
      <p className="text-sm">At the cursor: {state}</p>

      <p className="mt-6 text-sm">Conceptual V/f relationship: voltage proportional to frequency, normalised to 1 at 60 Hz. Current point <span className="font-mono">{hz} Hz, {ratio}</span>.</p>
      <svg viewBox="0 0 320 120" role="img" className="w-full max-w-sm" aria-label={`Straight V/f line from 10 to 60 hertz. At ${hz} hertz the normalised voltage is ${ratio}.`}>
        <path d="M10 5V110H315" fill="none" className="stroke-titanium" />
        <line x1={10 + MIN_HZ * 5} y1={110 - vfRatio(MIN_HZ) * 100} x2={10 + MAX_HZ * 5} y2={10} className="stroke-mint" strokeWidth={3} />
        <circle cx={10 + hz * 5} cy={110 - vfRatio(hz) * 100} r={7} className="fill-signal" />
      </svg>
      <p aria-live="polite" className="sr-only">
        {running ? `Playing at ${hz} Hz, normalised voltage ${ratio}.` : `Paused at ${hz} Hz, normalised voltage ${ratio}. ${state}`}
      </p>
    </DemoFrame>
  );
}
