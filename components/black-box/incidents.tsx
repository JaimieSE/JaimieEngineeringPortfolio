"use client";

import Link from "next/link";
import { Filter } from "@/components/ui/filter";
import { useQuery } from "@/components/ui/use-query";
import { archNodes } from "@/content/architecture";
import { incidents } from "@/content/incidents";
import { projectBySlug } from "@/content/projects";
import { demoLabel, disciplineLabel } from "@/lib/labels";
import type { Discipline } from "@/lib/types";

const projectOptions = [...new Set(incidents.map((i) => i.project))].map((slug): [string, string] => [slug, projectBySlug(slug).title]);
const disciplineOptions = Object.entries(disciplineLabel);

export function Incidents() {
  const [project, setProject] = useQuery("project");
  const [discipline, setDiscipline] = useQuery("focus");
  const active = (value: string, options: [string, string][]) => (options.some(([id]) => id === value) ? value : "");
  const p = active(project, projectOptions);
  const d = active(discipline, disciplineOptions);
  const shown = incidents.filter((i) => (!p || i.project === p) && (!d || i.disciplines.includes(d as Discipline)));

  return (
    <>
      <div className="space-y-3">
        <Filter label="Filter by project" options={projectOptions} value={p} onChange={setProject} />
        <Filter label="Filter by discipline" options={disciplineOptions} value={d} onChange={setDiscipline} />
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-muted-dark">
        {shown.length ? `${shown.length} of ${incidents.length} incidents` : "No incident matches both filters. Set one of them back to All."}
      </p>
      {shown.map((i) => (
        <article key={i.id} id={i.id} className="mt-12 scroll-mt-6 border-t-2 border-ceramic pt-6 target:border-signal">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
            <div>
              <p className="font-mono text-sm text-muted-dark">{i.id.toUpperCase()}</p>
              <h2 className="mt-2 text-3xl sm:text-4xl">{i.title}</h2>
              <p className="mt-4 text-lg">{i.symptom}</p>
              <dl className="mt-6 divide-y divide-titanium/40 border-y border-titanium/40">
                {i.evidence.map((e) => (
                  <div key={e.label} className="flex flex-col py-3"><dt className="order-2 text-sm text-muted-dark">{e.label}</dt><dd className="font-mono text-xl text-mint">{e.value}</dd></div>
                ))}
              </dl>
            </div>
            <div>
              {([["Finding", i.finding], ["Action", i.action], ["Outcome", i.outcome], ["Still uncertain", i.uncertainty]] as const).map(([stage, text]) => (
                <details key={stage} open={stage === "Finding"} className="border-b border-titanium/40">
                  <summary className="font-display flex min-h-14 cursor-pointer items-center justify-between text-xl after:text-2xl after:text-signal after:content-['+'] [[open]>&]:after:content-['−']">{stage}</summary>
                  <p className="max-w-[60ch] pb-5">{text}</p>
                </details>
              ))}
              <p className="mt-6 border-l-4 border-signal pl-4 text-lg"><strong className="block text-sm font-medium text-muted-dark">Lesson</strong>{i.lesson}</p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                <li><Link className="link" href={`/projects/${i.project}`}>{projectBySlug(i.project).title}</Link></li>
                {i.demo && <li><Link className="link" href={`/projects/${i.project}#${i.demo}`}>Try the demo: {demoLabel[i.demo]}</Link></li>}
                {i.nodes && <li><Link className="link" href={`/projects/${i.project}#architecture`}>Parts involved: {i.nodes.map((n) => archNodes.find((a) => a.id === n)!.name).join(", ")}</Link></li>}
              </ul>
            </div>
          </div>
        </article>
      ))}
    </>
  );
}
