"use client";

import Link from "next/link";
import { Filter } from "@/components/ui/filter";
import { useQuery } from "@/components/ui/use-query";
import { projects } from "@/content/projects";
import { disciplineLabel } from "@/lib/labels";
import type { Discipline } from "@/lib/types";

export function Archive() {
  const [query, setFocus] = useQuery("focus");
  const focus = query in disciplineLabel ? (query as Discipline) : "";
  const shown = projects.filter((p) => !focus || p.disciplines.includes(focus));
  return (
    <>
      <Filter label="Filter by discipline" options={Object.entries(disciplineLabel)} value={focus} onChange={setFocus} />
      <p aria-live="polite" className="mt-4 text-sm text-muted">{shown.length} of {projects.length} projects</p>
      <ul className="mt-6 border-t-2 border-carbon">
        {shown.map((p) => (
          <li key={p.slug} className="grid gap-x-10 gap-y-2 border-b border-titanium/50 py-7 md:grid-cols-[1.2fr_1.4fr_0.8fr]">
            <div>
              <h2 className={p.tier === "supporting" ? "text-xl" : "text-3xl"}>
                <Link className="decoration-signal decoration-2 underline-offset-4 hover:underline" href={`/projects/${p.slug}`}>{p.title}</Link>
              </h2>
              {p.when && <p className="mt-2 text-sm text-muted">{p.when}</p>}
            </div>
            <p className="max-w-[60ch]">{p.summary}</p>
            <p className="text-sm"><strong className="block font-medium">{p.status}</strong>{p.role}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
