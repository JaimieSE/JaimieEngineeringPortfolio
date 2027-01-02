"use client";

import Link from "next/link";
import { Filter } from "@/components/ui/filter";
import { useQuery } from "@/components/ui/use-query";
import { cardFit, ProjectMedia } from "@/components/media/project-media";
import { mediaFor } from "@/content/media";
import { projects } from "@/content/projects";
import { disciplineLabel } from "@/lib/labels";
import type { Discipline, Project } from "@/lib/types";

const stretched = "after:absolute after:inset-0 decoration-signal decoration-2 underline-offset-4 group-hover:underline";

const Picture = ({ slug, className = "" }: { slug: string; className?: string }) => {
  const media = mediaFor(slug, "preview");
  if (!media) return null;
  const { fit, ground } = cardFit(media);
  return (
    <figure className={className}>
      <div className={`cut relative aspect-[16/9] overflow-hidden ${ground}`}><ProjectMedia media={media} fit={fit} className="transition-transform duration-500 group-hover:scale-[1.03]" /></div>
      <figcaption className="mt-2 text-sm text-muted">{media.caption}</figcaption>
    </figure>
  );
};

const Feature = ({ p }: { p: Project }) => (
  <li className={`group relative grid gap-x-10 gap-y-5 border-t border-titanium/60 py-7 lg:py-9 ${mediaFor(p.slug, "preview") ? "md:grid-cols-[1fr_1.15fr]" : ""}`}>
    <Picture slug={p.slug} />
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
    <Picture slug={p.slug} className="mb-4" />
    <h2 className="text-2xl"><Link className={stretched} href={`/projects/${p.slug}`}>{p.title}</Link></h2>
    <p className="mt-2 mb-5 max-w-[50ch]">{p.summary}</p>
    <p className="mt-auto text-sm"><span className="font-medium">{p.status}</span><span className="block text-muted">{p.role}</span></p>
  </li>
);

export function Archive() {
  const [query, setFocus] = useQuery("focus");
  const focus = query in disciplineLabel ? (query as Discipline) : "";
  const shown = projects.filter((p) => !focus || p.disciplines.includes(focus));
  const featured = shown.filter((p) => p.tier !== "supporting");
  const compact = shown.filter((p) => p.tier === "supporting");
  return (
    <>
      <Filter label="Filter by discipline" options={Object.entries(disciplineLabel)} value={focus} onChange={setFocus} />
      <p aria-live="polite" className="mt-4 mb-6 text-sm text-muted">{shown.length} of {projects.length} projects</p>
      <ul>{featured.map((p) => <Feature key={p.slug} p={p} />)}</ul>
      {compact.length > 0 && <ul className="grid gap-px border border-titanium/60 bg-titanium/60 lg:grid-cols-6 lg:[&>li]:col-span-2 lg:[&>li:nth-last-child(-n+2)]:col-span-3">{compact.map((p) => <Compact key={p.slug} p={p} />)}</ul>}
    </>
  );
}
