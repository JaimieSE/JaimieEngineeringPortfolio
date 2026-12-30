"use client";

import Link from "next/link";
import { Filter } from "@/components/ui/filter";
import { useQuery } from "@/components/ui/use-query";
import { ConceptImage, ConceptNote, hasImage } from "@/components/project/concept-image";
import { projects } from "@/content/projects";
import { disciplineLabel } from "@/lib/labels";
import type { Discipline, Project } from "@/lib/types";

const stretched = "after:absolute after:inset-0 decoration-signal decoration-2 underline-offset-4 group-hover:underline";

const Feature = ({ p }: { p: Project }) => (
  <li className="group relative grid gap-x-10 gap-y-5 border-t border-titanium/60 py-7 md:grid-cols-[1fr_1.15fr] lg:py-9">
    <div className="cut relative aspect-[16/9] overflow-hidden bg-carbon"><ConceptImage slug={p.slug} className="transition-transform duration-500 group-hover:scale-[1.03]" /></div>
    <div className="flex flex-col justify-center">
      <h2 className="text-3xl font-semibold lg:text-4xl"><Link className={stretched} href={`/projects/${p.slug}`}>{p.title}</Link></h2>
      <p className="mt-3 max-w-[56ch] text-lg leading-snug">{p.summary}</p>
      <dl className="mt-5 grid grid-cols-[4.5rem_1fr] gap-y-1 text-[0.95rem]">
        {[["Role", p.role], ["When", p.when], ["Status", p.status]].filter(([, v]) => v).map(([term, detail]) => <div key={term} className="contents"><dt className="text-muted">{term}</dt><dd>{detail}</dd></div>)}
      </dl>
    </div>
  </li>
);

const Compact = ({ p }: { p: Project }) => (
  <li className="group relative flex flex-col bg-ceramic p-5 transition-colors hover:bg-[#fbfaf6] sm:p-6">
    <h2 className="text-2xl"><Link className={stretched} href={`/projects/${p.slug}`}>{p.title}</Link></h2>
    <p className="mt-2 mb-5 max-w-[50ch]">{p.summary}</p>
    <p className="mt-auto text-sm"><span className="font-medium">{p.status}</span><span className="block text-muted">{p.role}</span></p>
  </li>
);

export function Archive() {
  const [query, setFocus] = useQuery("focus");
  const focus = query in disciplineLabel ? (query as Discipline) : "";
  const shown = projects.filter((p) => !focus || p.disciplines.includes(focus));
  const featured = shown.filter((p) => hasImage(p.slug));
  const compact = shown.filter((p) => !hasImage(p.slug));
  return (
    <>
      <Filter label="Filter by discipline" options={Object.entries(disciplineLabel)} value={focus} onChange={setFocus} />
      <div className="mt-4 mb-6 flex flex-wrap justify-between gap-x-8 gap-y-1">
        <p aria-live="polite" className="text-sm text-muted">{shown.length} of {projects.length} projects</p>
        <ConceptNote />
      </div>
      <ul>{featured.map((p) => <Feature key={p.slug} p={p} />)}</ul>
      {compact.length > 0 && <ul className="grid gap-px border border-titanium/60 bg-titanium/60 lg:grid-cols-6 lg:[&>li]:col-span-2 lg:[&>li:nth-last-child(-n+2)]:col-span-3">{compact.map((p) => <Compact key={p.slug} p={p} />)}</ul>}
    </>
  );
}
