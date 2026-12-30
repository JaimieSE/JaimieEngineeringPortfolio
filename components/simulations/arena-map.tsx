import { COLS, PER_CELL, ROWS, type Grid } from "@/lib/sim/occupancy";

const cells = (grid: Grid, inset: number, keep: (i: number) => boolean) => {
  let d = "";
  grid.forEach((on, i) => { if (on && keep(i)) d += `M${(i % COLS) + inset} ${Math.floor(i / COLS) + inset}h${1 - 2 * inset}v${1 - 2 * inset}h${2 * inset - 1}z`; });
  return d;
};

function gridLines(step: number) {
  let d = "";
  for (let x = 0.5; x < COLS; x += step) d += `M${x} 0V${ROWS}`;
  for (let y = 0.5; y < ROWS; y += step) d += `M0 ${y}H${COLS}`;
  return d;
}

interface ArenaLayersProps { walls: Grid; grid: Grid; path?: number[] | null; removed?: Grid }

/** The arena in cell units. Cells in `grid` but not in `walls` are speckle; `removed` marks cells the filter cleared. */
export function ArenaLayers({ walls, grid, path, removed }: ArenaLayersProps) {
  const point = (i: number) => `${(i % COLS) + 0.5} ${Math.floor(i / COLS) + 0.5}`;
  return (
    <>
      <path d={gridLines(1)} className="fill-none stroke-ceramic/10" strokeWidth={0.05} />
      <path d={gridLines(PER_CELL)} className="fill-none stroke-ceramic/30" strokeWidth={0.07} />
      {removed && <path d={cells(removed, 0.35, () => true)} className="fill-titanium" />}
      <path d={cells(grid, 0, (i) => !!walls[i])} className="fill-ceramic" />
      <path d={cells(grid, 0.14, (i) => !walls[i])} className="fill-mint" />
      {path && <path d={`M${path.map(point).join("L")}`} pathLength={1} className="route fill-none stroke-signal" strokeWidth={0.4} strokeLinejoin="round" />}
      <circle cx={4.5} cy={20.5} r={1.5} className="fill-signal/25" />
      <path d="M4.5 19.3l1 2.2-1-.55-1 .55z" className="fill-signal stroke-signal" strokeWidth={0.2} strokeLinejoin="round" />
      <circle cx={36.5} cy={4.5} r={1.05} className="fill-none stroke-signal" strokeWidth={0.25} />
      <path d="M36.5 2.7v3.6M34.7 4.5h3.6" className="stroke-signal" strokeWidth={0.25} />
    </>
  );
}

export function ArenaMap({ label, ...layers }: ArenaLayersProps & { label: string }) {
  return (
    <svg viewBox={`-0.5 -0.5 ${COLS + 1} ${ROWS + 1}`} role="img" aria-label={label} className="block w-full">
      <ArenaLayers {...layers} />
    </svg>
  );
}
