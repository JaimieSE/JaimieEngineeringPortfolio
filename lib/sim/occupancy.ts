/** Synthetic 3 x 5 cell arena used by the homepage and the LiDAR demo. Not a real robot map. */
export const PER_CELL = 8;
export const COLS = 5 * PER_CELL + 1;
export const ROWS = 3 * PER_CELL + 1;

export type Grid = Uint8Array;
export const at = (x: number, y: number) => y * COLS + x;

export const START = at(4, 20);
export const GOAL = at(36, 4);

/** Interior walls as [x, y, length, vertical]. */
const WALLS: [number, number, number, boolean][] = [
  [8, 8, 17, true],
  [16, 0, 17, true],
  [24, 8, 17, true],
  [24, 8, 9, false],
  [32, 16, 9, true],
];

export function arena(): Grid {
  const grid = new Uint8Array(COLS * ROWS);
  for (let x = 0; x < COLS; x++) grid[at(x, 0)] = grid[at(x, ROWS - 1)] = 1;
  for (let y = 0; y < ROWS; y++) grid[at(0, y)] = grid[at(COLS - 1, y)] = 1;
  for (const [x, y, length, vertical] of WALLS)
    for (let i = 0; i < length; i++) grid[vertical ? at(x, y + i) : at(x + i, y)] = 1;
  return grid;
}

/** Deterministic, so the server and the browser draw the same picture. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function withSpeckle(grid: Grid, count = 150, seed = 7): Grid {
  const next = random(seed);
  const noisy = grid.slice();
  for (let i = 0; i < count; i++) {
    const cell = at(1 + Math.floor(next() * (COLS - 2)), 1 + Math.floor(next() * (ROWS - 2)));
    if (cell !== START && cell !== GOAL) noisy[cell] = 1;
  }
  return noisy;
}

/** Drops connected groups (4-neighbour) smaller than `minSize`. Returns the kept grid and the group counts. */
export function removeSmallBlobs(grid: Grid, minSize: number) {
  const kept = new Uint8Array(grid.length);
  const seen = new Uint8Array(grid.length);
  let blobs = 0;
  let removed = 0;
  for (let start = 0; start < grid.length; start++) {
    if (!grid[start] || seen[start]) continue;
    const blob = [start];
    seen[start] = 1;
    for (let i = 0; i < blob.length; i++)
      for (const n of neighbours(blob[i])) if (grid[n] && !seen[n]) { seen[n] = 1; blob.push(n); }
    blobs++;
    if (blob.length >= minSize) for (const cell of blob) kept[cell] = 1;
    else removed++;
  }
  return { grid: kept, blobs, removed };
}

function neighbours(cell: number): number[] {
  const x = cell % COLS;
  const result: number[] = [];
  if (x > 0) result.push(cell - 1);
  if (x < COLS - 1) result.push(cell + 1);
  if (cell >= COLS) result.push(cell - COLS);
  if (cell < COLS * (ROWS - 1)) result.push(cell + COLS);
  return result;
}

/** Shortest route that keeps one clear cell around the robot, or null when the map has no way through. */
export function route(grid: Grid, from = START, to = GOAL): number[] | null {
  const blocked = (cell: number) => {
    const x = cell % COLS;
    const y = Math.floor(cell / COLS);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        if (x + dx < 0 || x + dx >= COLS || y + dy < 0 || y + dy >= ROWS || grid[at(x + dx, y + dy)]) return true;
    return false;
  };
  if (blocked(from) || blocked(to)) return null;
  const parent = new Map<number, number>([[from, from]]);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    if (cell === to) {
      const path = [cell];
      while (path[0] !== from) path.unshift(parent.get(path[0])!);
      return path;
    }
    for (const n of neighbours(cell)) if (!parent.has(n) && !blocked(n)) { parent.set(n, cell); queue.push(n); }
  }
  return null;
}
