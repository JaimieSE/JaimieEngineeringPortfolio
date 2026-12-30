"use client";

import { useMemo, useState, type ComponentProps } from "react";
import { Fader, Instrument, Readout } from "@/components/ui/instrument";
import { arena, COLS, PER_CELL, removeSmallBlobs, route, ROWS, withSpeckle } from "@/lib/sim/occupancy";
import { ArenaLayers } from "./arena-map";
import { Key, Legend, ResetKey } from "./plot";

const DEFAULTS = { filtered: false, showRoute: true, minSize: 8 };

/** Drawing layouts in SVG units. `cell` is the size of one map cell. */
const WIDE = { cell: 19, left: 58, right: 22, top: 14, bottom: 48, font: 14 };
const NARROW: typeof WIDE = { cell: 4.95, left: 42, right: 6, top: 6, bottom: 34, font: 11 };

export function LidarDemo() {
  const [{ filtered, showRoute, minSize }, set] = useState(DEFAULTS);
  const update = (patch: Partial<typeof DEFAULTS>) => set((s) => ({ ...s, ...patch }));
  const { walls, raw } = useMemo(() => { const walls = arena(); return { walls, raw: withSpeckle(walls) }; }, []);
  const result = useMemo(() => {
    const kept = removeSmallBlobs(raw, minSize);
    const cleared = raw.map((on, i) => (on && !kept.grid[i] ? 1 : 0));
    return { ...kept, cleared, count: cleared.reduce((sum, on) => sum + on, 0) };
  }, [raw, minSize]);
  const grid = filtered ? result.grid : raw;
  const path = useMemo(() => route(grid), [grid]);
  const status = path ? "Route found from start to goal." : "No route. False obstacles close every way through.";
  const map = {
    walls, grid, path: showRoute ? path : null, removed: filtered ? result.cleared : undefined,
    label: `Synthetic arena, ${COLS} by ${ROWS} cells, ${filtered ? "filtered" : "raw"}. ${status}`,
  };

  return (
    <Instrument
      title="LiDAR speckle filter"
      subtitle="Stray returns land in the map as tiny obstacles. Filter out the small groups and see whether a route opens."
      legend={
        <Legend>
          <Key name="Wall"><path d="M5 0H17V12H5Z" className="fill-ceramic" /></Key>
          <Key name="Speckle"><path d="M7 2H15V10H7Z" className="fill-mint" /></Key>
          <Key name="Removed"><path d="M9 4H13V8H9Z" className="fill-titanium" /></Key>
          <Key name="Robot and route"><path d="M0 6H9" className="stroke-signal" strokeWidth={3} /><path d="M16 0L21 11L16 8.500L11 11Z" className="fill-signal" /></Key>
          <Key name="Goal"><path d="M11 0V12M5 6H17M7 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" className="stroke-signal" strokeWidth={1.5} /></Key>
        </Legend>
      }
      notice="The arena, the noise, the filter rule and the route are all synthetic. This is not the robot's map or its original filter code."
      recorded="1,375 of 1,427 map blobs were speckle. Filtering cut false wall cells from 8,372 to 372, about 95%. Vectorising made the grid update 6× faster."
    >
      <div className="grid gap-3 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="panel grid min-w-0 content-center">
          <Plot {...map} layout={WIDE} className="mx-auto hidden max-w-[52rem] md:block" />
          <Plot {...map} layout={NARROW} className="md:hidden" />
        </div>

        <div className="panel grid content-between gap-y-4 p-4 sm:grid-cols-2 sm:gap-x-10 sm:p-5 xl:grid-cols-1">
          <div>
            <h4 className="mb-3 font-display text-lg font-medium">Map data</h4>
            <div role="group" aria-label="Map data" className="mb-3 grid grid-cols-2">
              <Segment on={!filtered} onClick={() => update({ filtered: false })}>Raw</Segment>
              <Segment on={filtered} onClick={() => update({ filtered: true })}>Filtered</Segment>
            </div>
            <Fader id="lidar-min" label="Smallest group to keep" unit={minSize === 1 ? "cell" : "cells"} min={1} max={16} step={1} digits={0} value={minSize} onChange={(v) => update({ minSize: v, filtered: true })} />
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" className="size-5 accent-signal" checked={showRoute} onChange={(e) => update({ showRoute: e.target.checked })} />
              Show planned route
            </label>
          </div>
          <div className="border-[#323a40] max-sm:border-t max-sm:pt-5 xl:border-t xl:pt-4">
            <h4 className="mb-3 font-display text-lg font-medium">Synthetic map</h4>
            <dl className="grid grid-cols-[1fr_auto] items-center gap-y-2 text-sm">
              <dt>Groups found</dt><dd className="grid"><Readout>{result.blobs}</Readout></dd>
              <dt>Groups removed</dt><dd className="grid"><Readout>{filtered ? result.removed : 0}</Readout></dd>
              <dt>Cells cleared</dt><dd className="grid"><Readout>{filtered ? result.count : 0}</Readout></dd>
            </dl>
            <p aria-live="polite" className="mt-3 flex min-h-12 gap-2.5 text-sm font-medium">
              <svg viewBox="0 0 16 16" width={16} height={16} fill="none" strokeWidth={2.4} className={`mt-1 shrink-0 ${path ? "stroke-mint" : "stroke-signal"}`} aria-hidden="true">
                <path d={path ? "M2 8.500L6.500 13L14 3.500" : "M3 3L13 13M13 3L3 13"} />
              </svg>
              {status}
            </p>
          </div>
          <div className="grid sm:col-span-2 xl:col-span-1">
            <ResetKey onClick={() => set(DEFAULTS)} />
          </div>
        </div>
      </div>
    </Instrument>
  );
}

function Segment({ on, ...button }: { on: boolean } & ComponentProps<"button">) {
  return (
    <button type="button" aria-pressed={on} className={`key first:border-r-0 ${on ? "key-primary" : ""}`} onClick={button.onClick}>
      <svg viewBox="0 0 10 10" width={10} height={10} aria-hidden="true"><circle cx={5} cy={5} r={4} fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.4} /></svg>
      {button.children}
    </button>
  );
}

/** The map with a cell scale. Ticks sit on cell centres, where the grid lines are. */
function Plot({ layout, label, className, ...layers }: { layout: typeof WIDE; label: string; className: string } & ComponentProps<typeof ArenaLayers>) {
  const { cell, left, right, top, bottom, font } = layout;
  const x1 = left + COLS * cell;
  const y1 = top + ROWS * cell;
  const gap = font * 0.5;
  const marks = (count: number) => Array.from({ length: Math.ceil(count / PER_CELL) }, (_, i) => i * PER_CELL);
  return (
    <svg viewBox={`0 0 ${x1 + right} ${y1 + bottom}`} role="img" aria-label={label} className={`w-full ${className}`}>
      <rect x={left} y={top} width={COLS * cell} height={ROWS * cell} fill="#0d1012" />
      <g transform={`translate(${left} ${top}) scale(${cell})`}><ArenaLayers {...layers} /></g>
      <g fontSize={font} className="fill-ceramic font-mono">
        {marks(COLS).map((n) => (
          <g key={n} transform={`translate(${left + (n + 0.5) * cell} ${y1})`}>
            <path d={`M0 0v${gap}`} stroke="#c9cec9" />
            <text y={gap + font} textAnchor="middle">{n}</text>
          </g>
        ))}
        {marks(ROWS).map((n) => (
          <g key={n} transform={`translate(${left} ${top + (n + 0.5) * cell})`}>
            <path d={`M0 0h${-gap}`} stroke="#c9cec9" />
            <text x={-gap - 2} y={font * 0.35} textAnchor="end">{n}</text>
          </g>
        ))}
        <text x={(left + x1) / 2} y={y1 + gap + font * 2.2} textAnchor="middle">x (cells)</text>
        <text transform={`translate(${font * 0.85 + (layout === WIDE ? 6 : 2)} ${(top + y1) / 2}) rotate(-90)`} textAnchor="middle">y (cells)</text>
      </g>
    </svg>
  );
}
