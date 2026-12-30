import Link from "next/link";
import { incidentById } from "@/content/incidents";
import type { Stage } from "@/lib/types";

const state = {
  done: { label: "Done", mark: "bg-carbon" },
  ongoing: { label: "Ongoing", mark: "bg-mint" },
  pending: { label: "Pending", mark: "border-2 border-signal bg-ceramic" },
};

export function Timeline({ stages }: { stages: Stage[] }) {
  return (
    <>
      <p className="max-w-[65ch] text-sm text-muted">Grouped by stage of work. Dates appear only where they are documented, and the order does not imply an exact chronology.</p>
      <ul className="mt-6 ml-2 border-l-2 border-carbon">
        {stages.map((s) => (
          <li key={s.name} className="relative pb-7 pl-8 last:pb-0">
            <span aria-hidden className={`absolute top-1.5 -left-[9px] size-4 ${state[s.state].mark}`} />
            <h3 className="text-xl">{s.name}</h3>
            <p className="text-sm text-muted">{state[s.state].label}{s.date && `, ${s.date}`}</p>
            <p className="mt-1 max-w-[60ch]">{s.note}</p>
            {s.incident && <Link className="link" href={`/black-box#${s.incident}`}>{incidentById(s.incident).title}</Link>}
          </li>
        ))}
      </ul>
    </>
  );
}
