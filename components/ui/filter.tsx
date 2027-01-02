"use client";

import { useEffect, useRef } from "react";

/** A segmented control where the empty value means "show everything". On phones it is one row that scrolls sideways to the screen edge. */
export function Filter({ label, options, value, onChange }: { label: string; options: [string, string][]; value: string; onChange: (v: string) => void }) {
  const known = options.some(([id]) => id === value) ? value : "";
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const active = row.current!.querySelector<HTMLElement>("[aria-pressed=true]")!;
    row.current!.scrollLeft = active.offsetLeft - (row.current!.clientWidth - active.offsetWidth) / 2;
  }, [known]);
  return (
    <div ref={row} role="group" aria-label={label} className="relative flex pt-px pl-px max-sm:-mx-5 max-sm:scroll-px-5 max-sm:overflow-x-auto max-sm:px-5 max-sm:py-1.5 max-sm:[scrollbar-width:none] sm:flex-wrap">
      {[["", "All"] as [string, string], ...options].map(([id, text]) => (
        <button key={id} type="button" className="seg shrink-0 whitespace-nowrap" aria-pressed={id === known} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}
