"use client";

/** A row of toggle buttons where the empty value means "show everything". */
export function Filter({ label, options, value, onChange }: { label: string; options: [string, string][]; value: string; onChange: (v: string) => void }) {
  const known = options.some(([id]) => id === value) ? value : "";
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {[["", "All"] as [string, string], ...options].map(([id, text]) => (
        <button key={id} type="button" className="btn" aria-pressed={id === known} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}
