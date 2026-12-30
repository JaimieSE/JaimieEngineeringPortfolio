import type { ReactNode } from "react";

/**
 * Shared frame for every interactive demo. `notice` says what is illustrative;
 * `recorded` holds documented results, kept visually apart from the simulation.
 */
export function DemoFrame({ title, intro, notice, recorded, children }: {
  title: string;
  intro: string;
  notice: string;
  recorded?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="on-dark p-5 sm:p-8">
      <h3 className="text-2xl sm:text-3xl">{title}</h3>
      <p className="mt-3 max-w-[65ch] text-muted-dark">{intro}</p>
      <div className="mt-6">{children}</div>
      <p className="mt-6 max-w-[75ch] border-l-4 border-titanium pl-4 text-sm text-muted-dark">
        <strong className="text-ceramic">Illustrative.</strong> {notice}
      </p>
      {recorded && (
        <div className="mt-4 max-w-[75ch] border-l-4 border-mint pl-4 text-sm">
          <strong className="text-mint">Documented from the project.</strong> {recorded}
        </div>
      )}
    </section>
  );
}

/** Labelled range input with a visible value and unit. */
export function Range({ id, label, unit, value, min, max, step, onChange }: {
  id: string;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex justify-between gap-4 text-sm">
        <span>{label}</span>
        <output htmlFor={id} aria-live="off" className="font-mono">{value} {unit}</output>
      </label>
      <input id={id} type="range" aria-valuetext={`${value} ${unit}`} {...{ min, max, step, value }} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
