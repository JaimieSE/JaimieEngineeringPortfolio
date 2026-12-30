"use client";

import Link from "next/link";
import { Filter } from "@/components/ui/filter";
import { useQuery } from "@/components/ui/use-query";
import { archNodes } from "@/content/architecture";
import { incidents } from "@/content/incidents";
import { projectBySlug } from "@/content/projects";
import { demoLabel, disciplineLabel } from "@/lib/labels";
import type { Discipline, Incident } from "@/lib/types";

const projectOptions = [...new Set(incidents.map((i) => i.project))].map((slug): [string, string] => [slug, projectBySlug(slug).title]);
const disciplineOptions = Object.entries(disciplineLabel);

const Bars = ({ bars }: { bars: NonNullable<Incident["bars"]> }) => (
  <figure className="mt-5">
    <ul className="space-y-2.5">
      {bars.items.map((b) => (
        <li key={b.label} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
          <span>{b.label}</span><span className="font-mono tabular-nums">{b.text}</span>
          <span aria-hidden className="col-span-2 h-3 bg-[#2a3238]"><span className={`block h-full ${b.alert ? "bg-signal" : "bg-mint"}`} style={{ width: `${(b.value / bars.of) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
    <figcaption className="mt-2 text-sm text-muted-dark">{bars.note}</figcaption>
  </figure>
);

const Stage = ({ title, text }: { title: string; text: string }) => (
  <div className="border-t-2 border-titanium pt-3"><h3 className="text-lg font-medium">{title}</h3><p className="mt-1.5 max-w-[60ch] text-[0.95rem] leading-relaxed text-[#cdd2d3]">{text}</p></div>
);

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
      <div className="mt-6 grid gap-x-10 gap-y-8 lg:grid-cols-[17rem_1fr]">
        {shown.length > 0 && (
          <nav aria-label="Incidents" className="lg:sticky lg:top-4 lg:self-start">
            <ul className="grid gap-px border border-[#323a40] bg-[#323a40] sm:grid-cols-2 lg:grid-cols-1">
              {shown.map((i) => (
                <li key={i.id}>
                  <a href={`#${i.id}`} className="group flex h-full flex-col bg-[#1b2024] px-4 py-3 outline-offset-[-3px]! transition-colors hover:bg-[#2a3238]">
                    <span className="font-mono text-sm text-muted-dark">{i.id.toUpperCase()}</span>
                    <span className="leading-snug font-medium decoration-signal decoration-2 underline-offset-4 group-hover:underline">{i.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="min-w-0 space-y-8">
          {shown.map((i) => (
            <article key={i.id} id={i.id} className="instrument scroll-mt-4 target:border-signal">
              <header className="grid gap-x-10 gap-y-2 border-b border-[#2f363b] p-5 sm:p-7 xl:grid-cols-[1.2fr_1fr] xl:items-end">
                <div><p className="font-mono text-sm text-muted-dark">{i.id.toUpperCase()}, {projectBySlug(i.project).title}</p><h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{i.title}</h2></div>
                <p className="text-lg leading-snug">{i.symptom}</p>
              </header>
              <div className="grid border-b border-[#2f363b] xl:grid-cols-[1.2fr_1fr]">
                <dl className={`grid gap-px bg-[#2f363b] ${i.evidence.length > 1 ? "sm:auto-cols-fr sm:grid-flow-col" : ""}`}>
                  {i.evidence.map((e) => (
                    <div key={e.label} className="flex flex-col justify-end bg-[#101316] p-5 sm:justify-start sm:py-7 sm:pr-4 sm:pl-7"><dt className="order-2 mt-1 text-sm leading-snug text-muted-dark">{e.label}</dt><dd className={`font-mono tracking-tight text-mint ${e.value.length > 9 ? "text-2xl" : "text-4xl"}`}>{e.value}</dd></div>
                  ))}
                </dl>
                <div className="p-5 max-xl:border-t max-xl:border-[#2f363b] sm:p-7 xl:border-l xl:border-[#2f363b]">
                  <p className="font-display text-xl leading-snug"><span className="font-body mb-1 block text-sm text-muted-dark">Lesson</span>{i.lesson}</p>
                  {i.bars && <Bars bars={i.bars} />}
                </div>
              </div>
              <details open className="group/inv">
                <summary className="font-display flex min-h-14 cursor-pointer list-none items-center justify-between px-5 text-xl outline-offset-[-3px]! hover:bg-[#1b2024] sm:px-7 [&::-webkit-details-marker]:hidden">
                  Investigation
                  <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-none stroke-signal transition-transform group-open/inv:rotate-180" strokeWidth={2}><path d="M2 5l6 6 6-6" /></svg>
                </summary>
                <div className="grid gap-x-8 gap-y-6 px-5 pt-2 pb-7 sm:px-7 md:grid-cols-2">
                  <Stage title="Finding" text={i.finding} />
                  <Stage title="Action" text={i.action} />
                  <Stage title="Outcome" text={i.outcome} />
                  <Stage title="Still uncertain" text={i.uncertainty} />
                </div>
              </details>
              <ul className="flex flex-wrap gap-x-7 gap-y-2 border-t border-[#2f363b] px-5 py-4 text-[0.95rem] sm:px-7">
                <li><Link className="link" href={`/projects/${i.project}`}>View the project</Link></li>
                {i.demo && <li><Link className="link" href={`/projects/${i.project}#${i.demo}`}>Try the demo: {demoLabel[i.demo]}</Link></li>}
                {i.nodes && <li><Link className="link" href={`/projects/${i.project}?node=${i.nodes[0]}#architecture`}>Parts involved: {i.nodes.map((n) => archNodes.find((a) => a.id === n)!.name).join(", ")}</Link></li>}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
