"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArenaMap } from "@/components/simulations/arena-map";
import { arena, removeSmallBlobs, route, withSpeckle } from "@/lib/sim/occupancy";

export function HeroMap() {
  const [filtered, setFiltered] = useState(false);
  const { walls, raw, clean, path } = useMemo(() => {
    const walls = arena();
    const raw = withSpeckle(walls);
    const clean = removeSmallBlobs(raw, 8).grid;
    return { walls, raw, clean, path: route(clean) };
  }, []);
  return (
    <figure className="instrument flex flex-col justify-between gap-6 p-4 sm:p-6">
      <ArenaMap
        walls={walls}
        grid={filtered ? clean : raw}
        path={filtered ? path : null}
        label={filtered ? "Synthetic arena map after filtering: a clear route runs from the robot to its goal." : "Synthetic arena map covered in sensor speckle: no route from the robot to its goal."}
      />
      <figcaption className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-[44ch]">
          <p aria-live="polite" className="font-display text-xl">
            {filtered ? "Speckle gone. The robot has a way through." : "Sensor speckle looks like walls. The robot is stuck."}
          </p>
          <p className="mt-1 text-sm text-muted-dark">
            Synthetic map for illustration. <Link className="link text-ceramic" href="/black-box#bb-002">Read the real incident</Link>
          </p>
        </div>
        <button type="button" className="key key-primary" onClick={() => setFiltered(!filtered)}>
          {filtered ? "Bring back the speckle" : "Filter the speckle"}
        </button>
      </figcaption>
    </figure>
  );
}
