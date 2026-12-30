"use client";

import { useMemo, useState } from "react";
import { Range, DemoFrame } from "@/components/ui/demo-frame";
import { arena, removeSmallBlobs, route, withSpeckle } from "@/lib/sim/occupancy";
import { ArenaMap } from "./arena-map";

const DEFAULTS = { filtered: false, showRoute: true, minSize: 8 };

export function LidarDemo() {
  const [{ filtered, showRoute, minSize }, set] = useState(DEFAULTS);
  const update = (patch: Partial<typeof DEFAULTS>) => set((s) => ({ ...s, ...patch }));
  const { walls, raw } = useMemo(() => { const walls = arena(); return { walls, raw: withSpeckle(walls) }; }, []);
  const result = useMemo(() => removeSmallBlobs(raw, minSize), [raw, minSize]);
  const grid = filtered ? result.grid : raw;
  const path = useMemo(() => route(grid), [grid]);
  const status = path ? "Route found from start to goal." : "No route. False obstacles close every way through.";

  return (
    <DemoFrame
      title="LiDAR speckle filter"
      intro="Stray LiDAR returns land in the map as tiny obstacles. To a planner, an obstacle is an obstacle. Filter out the small groups and see whether a route opens."
      notice="The arena, the noise, the filter rule and the route are all synthetic. This is not the robot's map or its original filter code."
      recorded="1,375 of 1,427 map blobs were speckle. Filtering cut false wall cells from 8,372 to 372, about 95%. Vectorising made the grid update 6× faster."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <ArenaMap walls={walls} grid={grid} path={showRoute ? path : null} label={`Synthetic arena, ${filtered ? "filtered" : "raw"}. ${status}`} />
        <div className="space-y-4">
          <div role="group" aria-label="Map data" className="flex gap-2">
            <button type="button" className="btn flex-1 justify-center" aria-pressed={!filtered} onClick={() => update({ filtered: false })}>Raw</button>
            <button type="button" className="btn flex-1 justify-center" aria-pressed={filtered} onClick={() => update({ filtered: true })}>Filtered</button>
          </div>
          <Range id="lidar-min" label="Smallest group to keep" unit="cells" min={1} max={16} step={1} value={minSize} onChange={(v) => update({ minSize: v, filtered: true })} />
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" className="size-5 accent-signal" checked={showRoute} onChange={(e) => update({ showRoute: e.target.checked })} />
            Show planned route
          </label>
          <p aria-live="polite" className="font-medium">{status}</p>
          <p className="text-sm text-muted-dark">
            {filtered ? `Synthetic map: ${result.removed} of ${result.blobs} groups removed.` : `Synthetic map: ${result.blobs} separate groups.`}
          </p>
          <ul className="flex flex-wrap gap-x-5 text-sm">
            <li><span aria-hidden className="mr-2 inline-block size-3 bg-ceramic" />Wall</li>
            <li><span aria-hidden className="mr-2 inline-block size-3 bg-mint" />Speckle</li>
            <li><span aria-hidden className="mr-2 inline-block size-3 bg-signal" />Robot and route</li>
          </ul>
          <button type="button" className="btn" onClick={() => set(DEFAULTS)}>Reset</button>
        </div>
      </div>
    </DemoFrame>
  );
}
