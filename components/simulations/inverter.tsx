"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Fader, Instrument, Readout } from "@/components/ui/instrument";
import { CARRIER_HZ, carrier, gates, MAX_HZ, MIN_HZ, reference, vfRatio } from "@/lib/sim/inverter";
import { Key, Legend, ResetKey, ticks } from "./plot";

const QUERY = "(prefers-reduced-motion: reduce)";
function subscribe(notify: () => void) {
  const media = matchMedia(QUERY);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

const ZOOM_S = 3 / CARRIER_HZ;
const ZOOM_MS = ZOOM_S * 1000;
const DEAD_FILL = "#f2f1eb";
/** Two decimals without a negative zero. */
const fixed = (n: number) => (Math.round(n * 100) / 100 + 0).toFixed(2);

/** Drawing layouts in SVG units. */
const WIDE = { w: 900, left: 46, right: 14, font: 14.5, refH: 122, lane: 32, divisions: 10 };
const NARROW: typeof WIDE = { w: 252, left: 30, right: 12, font: 11, refH: 112, lane: 26, divisions: 5 };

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
  const now = gates(t, hz);
  const state = now.high ? "High side on, low side off." : now.low ? "Low side on, high side off." : "Both off (dead time).";
  const ratio = vfRatio(hz).toFixed(2);
  const readings = [
    ["Time", `${(t * 1000).toFixed(2)} ms`],
    ["Reference", fixed(reference(t, hz))],
    ["Carrier", fixed(carrier(t))],
    ["Gate state", now.high ? "High on" : now.low ? "Low on" : "Both off"],
  ];
  const scope = {
    hz, t,
    label: `Sine reference at ${hz} hertz over a triangle carrier at ${CARRIER_HZ} hertz for one period of ${(period * 1000).toFixed(1)} milliseconds, with the cursor at ${Math.round(cursor)} percent. Below, complementary high side and low side gate signals over 3 carrier periods, with a shaded gap where both are off at each change. At the cursor: ${state}`,
  };

  return (
    <Instrument
      title="Inverter waveform explorer"
      subtitle="A sine reference is compared with a much faster triangle carrier to make two complementary gate signals."
      legend={
        <Legend>
          <Key name="Reference"><path d="M0 6Q5.500 -5 11 6T22 6" className="stroke-mint" strokeWidth={2.5} /></Key>
          <Key name="Carrier"><path d="M0 11L5.500 1L11 11L16.500 1L22 11" className="stroke-titanium" strokeWidth={1.5} /></Key>
          <Key name="Dead time, both off"><path d="M7 0H15V12H7Z" fill={DEAD_FILL} fillOpacity={0.3} /><path d="M7 0V12M15 0V12" stroke={DEAD_FILL} strokeDasharray="2 2" /></Key>
          <Key name="Cursor"><path d="M11 2V12" className="stroke-signal" strokeWidth={2} /><path d="M6 0H16L11 6Z" className="fill-signal" /></Key>
        </Legend>
      }
      notice={`Educational drawing, not the controller code, a scope capture or evidence of safe operation. The ${CARRIER_HZ} Hz carrier and all amplitudes are chosen for this demo. The documented 5% dead time does not say what it is a percentage of, so the gap is drawn as 5% of a carrier period, only so that it can be seen.`}
      recorded="A solo, hand-soldered inverter driven by Python and pigpio PWM on a Raspberry Pi, with V/f control over 10 to 60 Hz and 5% dead time."
    >
      <div className="grid gap-3 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="panel grid min-w-0 content-between">
          <p className="m-3 border border-signal px-4 py-2 font-medium">Not verified on an oscilloscope. These waveforms are not measurements.</p>
          <Scope {...scope} layout={WIDE} className="hidden md:block" />
          <Scope {...scope} layout={NARROW} className="mx-auto max-w-md md:hidden" />
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#323a40] p-3 text-sm sm:px-5 md:grid-cols-4">
            {readings.map(([name, value]) => (
              <div key={name} className="grid gap-1 lg:grid-cols-[1fr_auto] lg:items-center"><dt>{name}</dt><dd className="grid"><Readout>{value}</Readout></dd></div>
            ))}
          </dl>
        </div>

        <div className="panel grid content-between gap-y-4 p-4 sm:grid-cols-2 sm:gap-x-10 sm:p-5 xl:grid-cols-1">
          <div>
            <h4 className="mb-3 font-display text-lg font-medium">Signal controls</h4>
            <Fader id="inv-hz" label="Fundamental frequency" unit="Hz" min={MIN_HZ} max={MAX_HZ} step={1} digits={0} value={hz} onChange={setHz} />
            <Fader id="inv-cursor" label="Cursor in one period" unit="%" min={0} max={100} step={0.5} digits={1} value={Math.round(cursor * 2) / 2} onChange={(c) => { setChoice(false); setCursor(c); }} />
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button type="button" className="key key-primary px-2" onClick={() => setChoice(!running)}>
                <svg viewBox="0 0 16 16" width={14} height={14} fill="currentColor" aria-hidden="true">
                  <path d={running ? "M3 2H6.500V14H3ZM9.5 2H13V14H9.500Z" : "M3 1.500L14 8L3 14.500Z"} />
                </svg>
                {running ? "Pause" : "Resume"}
              </button>
              <ResetKey onClick={() => { setHz(50); setCursor(25); setChoice(false); }} />
            </div>
          </div>
          <div className="border-[#323a40] max-sm:border-t max-sm:pt-5 xl:border-t xl:pt-4">
            <h4 className="mb-2 font-display text-lg font-medium">Conceptual V/f relationship</h4>
            <VfPlot hz={hz} />
          </div>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {running ? `Playing at ${hz} Hz, normalised voltage ${ratio}.` : `Paused at ${hz} Hz, normalised voltage ${ratio}. ${state}`}
      </p>
    </Instrument>
  );
}

/** Splits the zoom window into stretches of constant gate state, in fractions of the window. */
function gateRuns(from: number, hz: number) {
  const samples = 900;
  const runs: { high: boolean; low: boolean; start: number; end: number }[] = [];
  for (let i = 0; i < samples; i++) {
    const { high, low } = gates(from + (ZOOM_S * (i + 0.5)) / samples, hz);
    const last = runs.at(-1);
    if (last && last.high === high && last.low === low) last.end = (i + 1) / samples;
    else runs.push({ high, low, start: i / samples, end: (i + 1) / samples });
  }
  return runs;
}

function Scope({ hz, t, layout, label, className }: { hz: number; t: number; layout: typeof WIDE; label: string; className: string }) {
  const { w, left, right, font, refH, lane, divisions } = layout;
  const period = 1 / hz;
  const x1 = w - right;
  const span = x1 - left;
  const line = font * 1.3;

  // Vertical stack: reference and carrier, time axis, high side, low side, time axis.
  const top = line + 8;
  const refEnd = top + refH;
  const highTop = refEnd + line * 3.6 + 6;
  const lowTop = highTop + lane + line + 16;
  const gateEnd = lowTop + lane + 5;
  const height = gateEnd + line * 2 + 12;

  const wave = (v: number) => top + refH / 2 - v * (refH / 2 - 5);
  const curves = useMemo(() => {
    const at = (s: number, v: number) => `${(left + (s / period) * span).toFixed(1)} ${(top + refH / 2 - v * (refH / 2 - 5)).toFixed(1)}`;
    const sine = Array.from({ length: 201 }, (_, i) => at((period * i) / 200, reference((period * i) / 200, hz)));
    const corners = Array.from({ length: Math.ceil(period * CARRIER_HZ * 2) }, (_, i) => i / CARRIER_HZ / 2);
    return { sine: `M${sine.join("L")}`, triangle: `M${[...corners, period].map((s) => at(s, carrier(s))).join("L")}` };
  }, [hz, period, left, span, top, refH]);

  const runs = gateRuns(t - ZOOM_S / 2, hz);
  const step = (side: "high" | "low", y: number) =>
    `M${runs.map((r) => `${left + r.start * span} ${y + (r[side] ? 3 : lane - 1)}H${left + r.end * span}`).join("L")}`;
  const cursorX = left + (t / period) * span;
  const mid = left + span / 2;
  const half = (ZOOM_S / period / 2) * span;
  const windowFrom = Math.max(left, cursorX - half);
  const windowTo = Math.min(x1, cursorX + half);
  const offsets = layout === WIDE ? [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5] : [-4, -2, 0, 2, 4];
  const text = { fontSize: font, className: "fill-ceramic font-mono" };
  const edge = { fill: "none", stroke: "#465057" };

  return (
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} className={`w-full ${className}`}>
      {/* Reference and carrier over one fundamental period */}
      <text x={left} y={line - 2} {...text}>Amplitude (normalised)</text>
      <rect x={left} y={top} width={span} height={refH} fill="#0d1012" />
      <rect x={windowFrom} y={top} width={windowTo - windowFrom} height={refH} className="fill-signal/12" />
      {[-1, -0.5, 0, 0.5, 1].map((v) => (
        <g key={v}>
          <path d={`M${left} ${wave(v)}H${x1}`} stroke={v ? "#293136" : "#5a656c"} />
          {Number.isInteger(v) && <text x={left - 6} y={wave(v) + font * 0.35} textAnchor="end" {...text}>{v}</text>}
        </g>
      ))}
      {ticks(period * 1000, divisions).map((ms) => {
        const x = left + (ms / 1000 / period) * span;
        return (
          <g key={ms}>
            <path d={`M${x} ${top}V${refEnd}`} stroke="#293136" />
            <path d={`M${x} ${refEnd}v5`} stroke="#c9cec9" />
            <text x={x} y={refEnd + line + 3} textAnchor="middle" {...text}>{ms}</text>
          </g>
        );
      })}
      <text x={mid} y={refEnd + line * 2 + 2} textAnchor="middle" {...text}>Time in one period (ms)</text>
      <path d={curves.triangle} fill="none" className="stroke-titanium" strokeWidth={1.3} />
      <path d={curves.sine} fill="none" className="stroke-mint" strokeWidth={2.6} />
      <rect x={left} y={top} width={span} height={refH} {...edge} />
      <path d={`M${cursorX} ${top}V${refEnd}`} className="stroke-signal" strokeWidth={2} />
      <path d={`M${cursorX - 6} ${top - 7}h12l-6 8z`} className="fill-signal" />
      <circle cx={cursorX} cy={wave(reference(t, hz))} r={4} className="fill-mint" stroke="#0d1012" strokeWidth={1.5} />

      {/* Gate signals over three carrier periods, centred on the cursor */}
      <rect x={left} y={highTop - 5} width={span} height={lane + 10} fill="#0d1012" />
      <rect x={left} y={lowTop - 5} width={span} height={lane + 10} fill="#0d1012" />
      {offsets.map((ms) => {
        const x = mid + (ms / ZOOM_MS) * span;
        return (
          <g key={ms}>
            <path d={`M${x} ${highTop - 5}v${lane + 10}M${x} ${lowTop - 5}v${lane + 10}`} stroke="#293136" />
            <path d={`M${x} ${gateEnd}v5`} stroke="#c9cec9" />
            <text x={x} y={gateEnd + line + 3} textAnchor="middle" {...text}>{ms}</text>
          </g>
        );
      })}
      {runs.filter((r) => !r.high && !r.low).map((r) => (
        <g key={r.start}>
          <rect x={left + r.start * span} y={highTop - 5} width={(r.end - r.start) * span} height={gateEnd - highTop + 5} fill={DEAD_FILL} fillOpacity={0.24} />
          <path d={`M${left + r.start * span} ${highTop - 5}V${gateEnd}M${left + r.end * span} ${highTop - 5}V${gateEnd}`} stroke={DEAD_FILL} strokeOpacity={0.6} strokeWidth={0.7} strokeDasharray="3 3" />
        </g>
      ))}
      {([["high", "High side gate", highTop, "stroke-mint"], ["low", "Low side gate", lowTop, "stroke-ceramic"]] as const).map(([side, name, y, stroke]) => (
        <g key={side}>
          <text x={left} y={y - 10} {...text} stroke="#171b1f" strokeWidth={6} paintOrder="stroke">{name}</text>
          <text x={left - 6} y={y + font * 0.6} textAnchor="end" {...text}>on</text>
          <text x={left - 6} y={y + lane + font * 0.1} textAnchor="end" {...text}>off</text>
          <rect x={left} y={y - 5} width={span} height={lane + 10} {...edge} />
          <path d={step(side, y)} fill="none" className={stroke} strokeWidth={2.4} />
        </g>
      ))}
      <path d={`M${mid} ${highTop - 5}V${gateEnd}`} className="stroke-signal" strokeWidth={2} />
      <path d={`M${mid - 6} ${highTop - 12}h12l-6 8z`} className="fill-signal" />
      <text x={mid} y={gateEnd + line * 2 + 2} textAnchor="middle" {...text}>Time from cursor (ms)</text>
    </svg>
  );
}

function VfPlot({ hz }: { hz: number }) {
  const x = (f: number) => 40 + (f / MAX_HZ) * 208;
  const y = (v: number) => 126 - v * 100;
  const v = vfRatio(hz);
  const flip = hz > 32;
  return (
    <svg viewBox="0 0 262 164" role="img" className="block w-full max-w-xs" aria-label={`Straight V/f line from 10 to 60 hertz. At ${hz} hertz the normalised voltage is ${v.toFixed(2)}.`}>
      <g fontSize={13.5} className="fill-ceramic font-mono">
        <rect x={40} y={26} width={208} height={100} fill="#0d1012" />
        {[0, 10, 20, 30, 40, 50, 60].map((f) => (
          <g key={f}><path d={`M${x(f)} 26V126`} stroke="#293136" />{f % 20 === 0 && <text x={x(f)} y={142} textAnchor="middle">{f}</text>}</g>
        ))}
        {[0, 0.5, 1].map((n) => (
          <g key={n}><path d={`M40 ${y(n)}H248`} stroke="#293136" /><text x={34} y={y(n) + 4.500} textAnchor="end">{n}</text></g>
        ))}
        <path d="M40 26V126H248" fill="none" stroke="#c9cec9" />
        <text x={0} y={13}>Voltage (1 at 60 Hz)</text>
        <text x={144} y={159} textAnchor="middle">Frequency (Hz)</text>
        <path d={`M40 ${y(v)}H${x(hz)}V126`} fill="none" className="stroke-signal" strokeDasharray="4 3" />
        <path d={`M${x(MIN_HZ)} ${y(vfRatio(MIN_HZ))}L${x(MAX_HZ)} ${y(1)}`} className="stroke-mint" strokeWidth={2.6} />
        <circle cx={x(hz)} cy={y(v)} r={5.500} className="fill-signal" />
        <text x={flip ? x(hz) - 12 : x(hz) + 10} y={flip ? y(v) + 18 : y(v) + 12} textAnchor={flip ? "end" : "start"} className="fill-signal" stroke="#0d1012" strokeWidth={5} paintOrder="stroke">{v.toFixed(2)}</text>
      </g>
    </svg>
  );
}
