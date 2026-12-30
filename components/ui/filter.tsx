"use client";

/** A segmented control where the empty value means "show everything". */
export function Filter({ label, options, value, onChange }: { label: string; options: [string, string][]; value: string; onChange: (v: string) => void }) {
  const known = options.some(([id]) => id === value) ? value : "";
  return (
    <div role="group" aria-label={label} className="flex flex-wrap pt-px pl-px">
      {[["", "All"] as [string, string], ...options].map(([id, text]) => (
        <button key={id} type="button" className="seg" aria-pressed={id === known} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}
