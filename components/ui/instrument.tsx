import type { CSSProperties, ReactNode } from "react";

/** Instrument shell: title bar, body, and a footer that keeps illustration apart from recorded fact. */
export function Instrument({ title, subtitle, legend, notice, noticeTitle = "Illustrative model", recorded, heading: Heading = "h3", children }: {
  title: string;
  heading?: "h2" | "h3";
  subtitle: string;
  legend?: ReactNode;
  notice: string;
  noticeTitle?: string;
  recorded?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="instrument">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-[#2f363b] px-4 py-4 sm:px-7 sm:py-5">
        <div>
          <Heading className="text-2xl sm:text-[1.75rem]">{title}</Heading>
          <p className="mt-1 text-sm text-muted-dark">{subtitle}</p>
        </div>
        {legend}
      </header>
      <div className="p-3 sm:p-6">{children}</div>
      <footer className="grid gap-x-10 gap-y-4 border-t border-[#2f363b] px-4 py-4 text-sm leading-relaxed sm:px-7 md:grid-cols-2">
        <p className="text-muted-dark"><strong className="block font-medium text-ceramic">{noticeTitle}</strong>{notice}</p>
        {recorded && <p className="text-muted-dark"><strong className="block font-medium text-mint">Recorded on the project</strong>{recorded}</p>}
      </footer>
    </section>
  );
}

/** Compact fader with a boxed live value. */
export function Fader({ id, label, unit, value, min, max, step, digits = 2, onChange }: {
  id: string;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  digits?: number;
  onChange: (value: number) => void;
}) {
  const text = `${value.toFixed(digits)} ${unit}`;
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4">
      <label htmlFor={id} className="text-sm">{label}</label>
      <Readout live={false}>{text}</Readout>
      <input
        id={id}
        type="range"
        className="fader col-span-2"
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        aria-valuetext={text}
        {...{ min, max, step, value }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function Readout({ children, live = true }: { children: ReactNode; live?: boolean }) {
  return <span className={`min-w-22 border border-[#465057] bg-[#0c0f11] px-2.5 py-1 text-right font-mono text-sm tabular-nums ${live ? "text-mint" : ""}`}>{children}</span>;
}
