import type { Project } from "@/lib/types";
import { ConceptImage, hasImage } from "./concept-image";
import { Slash } from "./slash";

/** Header for every project except the Lite3, which has its own annotated hero. */
export function ProjectHero({ project: p }: { project: Project }) {
  const image = hasImage(p.slug);
  const facts = [["Role", p.role], ["Team", p.team], ["When", p.when], ["Status", p.status]].filter(([, v]) => v);
  return (
    <header className="border-b border-titanium/60">
      <div className={`shell grid gap-x-14 gap-y-8 py-9 lg:py-12 ${image ? "lg:grid-cols-[1fr_1.15fr]" : ""}`}>
        <div className="flex flex-col justify-center">
          <p className="ml-1 flex items-center gap-2.5 font-medium"><Slash />{p.title}</p>
          <h1 className="page-title mt-3">{p.headline}</h1>
          <p className="mt-5 max-w-[50ch] text-lg leading-relaxed">{p.summary}</p>
        </div>
        {image && (
          <figure>
            <div className="cut relative aspect-[16/10] overflow-hidden bg-carbon"><ConceptImage slug={p.slug} eager /></div>
            <figcaption className="mt-2 text-sm text-muted">Concept render, not project hardware, a photo or CAD.</figcaption>
          </figure>
        )}
      </div>
      <dl className="shell grid border-t border-titanium/60 sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {facts.map(([term, detail]) => (
          <div key={term} className="border-titanium/60 py-4 pr-6 max-sm:not-last:border-b lg:not-first:border-l lg:not-first:pl-6">
            <dt className="text-sm text-muted">{term}</dt>
            <dd className="mt-0.5 font-medium">{detail}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
