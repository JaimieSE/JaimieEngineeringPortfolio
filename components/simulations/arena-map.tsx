import { COLS, ROWS, type Grid } from "@/lib/sim/occupancy";

const cells = (grid: Grid, keep: (i: number) => boolean) => {
  let d = "";
  grid.forEach((on, i) => { if (on && keep(i)) d += `M${i % COLS} ${Math.floor(i / COLS)}h1v1h-1z`; });
  return d;
};

/** Draws the synthetic arena. Cells in `grid` but not in `walls` are speckle. */
export function ArenaMap({ walls, grid, path, label }: { walls: Grid; grid: Grid; path?: number[] | null; label: string }) {
  const point = (i: number) => `${(i % COLS) + 0.5} ${Math.floor(i / COLS) + 0.5}`;
  return (
    <svg viewBox={`-0.5 -0.5 ${COLS + 1} ${ROWS + 1}`} role="img" aria-label={label} className="block w-full">
      <path d={cells(grid, (i) => !!walls[i])} className="fill-ceramic" />
      <path d={cells(grid, (i) => !walls[i])} className="fill-mint" />
      {path && <path d={`M${path.map(point).join("L")}`} pathLength={1} className="route fill-none stroke-signal" strokeWidth={0.7} />}
      <circle cx={4.5} cy={20.5} r={1.1} className="fill-signal" />
      <circle cx={36.5} cy={4.5} r={0.95} className="fill-none stroke-signal" strokeWidth={0.5} />
    </svg>
  );
}
