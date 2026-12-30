import Link from "next/link";
import { incidentById } from "@/content/incidents";
import type { Stage } from "@/lib/types";

const state = {
  done: { label: "Done", mark: "bg-carbon" },
  ongoing: { label: "Ongoing", mark: "border-2 border-carbon bg-mint" },
  pending: { label: "Pending", mark: "border-2 border-signal bg-ceramic" },
};

export function Timeline({ stages }: { stages: Stage[] }) {
  return (
    <>
      <ul className="max-xl:ml-2 max-xl:border-l-2 max-xl:border-carbon xl:grid xl:auto-cols-fr xl:grid-flow-col xl:border-t-2 xl:border-carbon">
        {stages.map((s) => (
          <li key={s.name} className="relative pb-7 pl-8 last:pb-0 xl:pt-6 xl:pr-5 xl:pb-0 xl:pl-0">
            <span aria-hidden className={`absolute top-1.5 -left-[9px] size-4 xl:-top-[9px] xl:left-0 ${state[s.state].mark}`} />
            <h3 className="text-xl xl:text-lg">{s.name}</h3>
            <p className="mt-1 text-sm text-muted">{state[s.state].label}{s.date && `, ${s.date}`}</p>
            <p className="mt-2 max-w-[60ch] xl:text-[0.95rem] xl:leading-snug">{s.note}</p>
            {s.incident && <p className="mt-2 xl:text-[0.95rem] xl:leading-snug"><Link className="link" href={`/black-box#${s.incident}`}>{incidentById(s.incident).title}</Link></p>}
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-[65ch] text-sm text-muted">Grouped by stage of work. Dates appear only where they are documented, and the order does not imply an exact chronology.</p>
    </>
  );
}
