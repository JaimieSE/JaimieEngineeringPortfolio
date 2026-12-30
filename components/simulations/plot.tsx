import type { ReactNode } from "react";

/** Tick spacing of 1, 2 or 5 times a power of ten that gives at most `count` steps up to `max`. */
export function tickStep(max: number, count: number) {
  const rough = max / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  return power * [1, 2, 5, 10].find((k) => k * power >= rough - 1e-12)!;
}

export function ticks(max: number, count: number) {
  const step = tickStep(max, count);
  return Array.from({ length: Math.floor(max / step + 1e-9) + 1 }, (_, i) => Number((i * step).toPrecision(6)));
}

/** Legend entry with a 22 x 12 sample of the mark. */
export function Key({ name, children }: { name: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <svg viewBox="0 0 22 12" width={22} height={12} fill="none" aria-hidden="true">{children}</svg>
      {name}
    </li>
  );
}

export function Legend({ children }: { children: ReactNode }) {
  return <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-dark">{children}</ul>;
}

export function ResetKey({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="key" onClick={onClick}>
      <svg viewBox="0 0 16 16" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true">
        <path d="M13.5 8.500A5.5 5.5 0 1 1 11.6 4.300M12.2 1.200V4.800H8.6" />
      </svg>
      Reset
    </button>
  );
}
