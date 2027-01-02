import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { RecordTile } from "@/components/black-box/record-tile";
import { WorkTile } from "@/components/home/work-tile";
import { MediaFigure } from "@/components/media/media-figure";
import { Lite3Hero } from "@/components/project/lite3-hero";
import { ProjectHero } from "@/components/project/project-hero";
import { Timeline } from "@/components/project/timeline";
import { demos } from "@/components/simulations";
import { Statements } from "@/components/ui/ownership";
import { incidents } from "@/content/incidents";
import { media, mediaFor } from "@/content/media";
import { projectBySlug, projects } from "@/content/projects";
import { skills } from "@/content/skills";

const Architecture = demos.architecture;

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, summary } = projectBySlug((await params).slug);
  return { title, description: summary };
}

function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 border-t border-titanium/60 py-10 first:border-t-0 lg:py-14">
      <h2 className="mb-6 text-3xl font-semibold sm:text-4xl">{title}</h2>
      {children}
    </section>
  );
}

const Points = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>
    <ul className="mt-5 divide-y divide-titanium/50 border-y border-titanium/50 text-lg leading-snug">{items.map((i) => <li key={i} className="max-w-[60ch] py-4">{i}</li>)}</ul>
  </div>
);

export default async function ProjectPage({ params }: Props) {
  const p = projectBySlug((await params).slug);
  const related = (p.related ?? []).map(projectBySlug);
  const pictured = related.filter((r) => mediaFor(r.slug, "preview"));
  const gallery = media.filter((m) => m.project === p.slug && m.slots.includes("detail"));
  const ownIncidents = incidents.filter((i) => i.project === p.slug);
  const single = ownIncidents.length === 1;
  const ownSkills = skills.filter((s) => s.evidence.some((e) => e.project === p.slug));
  const ownDemos = p.demos?.filter((id) => id !== "architecture") ?? [];

  // The machine or the board is the story on these pages, so it comes before the list of who did what.
  const demoFirst = p.slug === "dallegs" || p.slug === "inverter";
  const explore = ownDemos.length > 0 && (
    <Section title="Explore it">
      <div className="space-y-8">{ownDemos.map((id) => { const Demo = demos[id]; return <div key={id} id={id} className="scroll-mt-4"><Demo /></div>; })}</div>
    </Section>
  );
  const stages = p.stages && <Section title="Stages of the work"><Timeline stages={p.stages} /></Section>;

  return (
    <article>
      {p.slug === "lite3" ? <><Lite3Hero /><div id="architecture" className="shell scroll-mt-4 pt-6"><Architecture /></div></> : <ProjectHero project={p} />}

      <div className="shell">
        {p.problem && <Section title="The problem"><p className="font-display max-w-[52ch] text-2xl leading-snug tracking-tight sm:text-[1.75rem]">{p.problem}</p></Section>}
        {demoFirst && explore}
        {p.status === "Ongoing" && stages}
        <Section title="Who did what" id="work"><Statements items={p.work} /></Section>
        {gallery.length > 0 && (
          <Section title="Photos and media" id="media">
            <div className="grid gap-x-6 gap-y-8 md:grid-cols-2">{gallery.map((m) => <MediaFigure key={m.src} media={m} />)}</div>
          </Section>
        )}
        {!demoFirst && explore}
        {p.decisions && (
          <Section title="Engineering decisions">
            <dl className="grid gap-x-10 gap-y-8 md:grid-cols-2">
              {p.decisions.map((d) => <div key={d.title} className="border-t-2 border-carbon pt-4"><dt className="font-display text-2xl leading-tight font-medium tracking-tight">{d.title}</dt><dd className="mt-3 max-w-[55ch]">{d.why}</dd></div>)}
            </dl>
          </Section>
        )}
      </div>

      {ownIncidents.length > 0 && (
        <section className="on-dark">
          <div className={`shell py-12 lg:py-16 ${single ? "grid gap-x-14 lg:grid-cols-2" : ""}`}>
            <div>
              <h2 className="text-3xl font-semibold sm:text-4xl">From the Black Box</h2>
              {single && <p className="mt-4 max-w-[44ch] text-lg leading-snug text-muted-dark">{ownIncidents[0].symptom}</p>}
            </div>
            <ul className={`mt-6 grid self-start gap-px border border-[#323a40] bg-[#323a40] ${single ? "lg:mt-0" : "sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none"}`}>
              {ownIncidents.map((i) => <li key={i.id} className="bg-[#1b2024]"><RecordTile id={i.id} /></li>)}
            </ul>
          </div>
        </section>
      )}

      <div className="shell"><div className={ownIncidents.length ? "" : "border-t border-titanium/60"}>
        {p.results && <Section title="Results" id="results"><Statements items={p.results} /></Section>}
        {(p.limits || p.lessons) && (
          <section className="grid gap-x-14 gap-y-10 border-t border-titanium/60 py-10 lg:grid-cols-2 lg:py-14">
            {p.limits && <Points title="Limits" items={p.limits} />}
            {p.lessons && <Points title="What I took from it" items={p.lessons} />}
          </section>
        )}
        {p.status !== "Ongoing" && stages}
        {ownSkills.length > 0 && (
          <Section title="Skills used">
            <ul className="flex flex-wrap gap-2">{ownSkills.map((s) => <li key={s.id}><Link className="flex min-h-11 items-center border border-titanium px-4 font-medium transition-colors hover:bg-carbon hover:text-ceramic" href={`/skills#${s.id}`}>{s.name}</Link></li>)}</ul>
          </Section>
        )}
        <Section title="Related projects">
          {pictured.length > 0 && <ul className="mb-3 grid gap-4 md:grid-cols-2">{pictured.map((r) => <WorkTile key={r.slug} slug={r.slug} />)}</ul>}
          <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-lg">
            {related.filter((r) => !mediaFor(r.slug, "preview")).map((r) => <li key={r.slug}><Link className="link" href={`/projects/${r.slug}`}>{r.title}</Link></li>)}
            <li><Link className="link" href="/projects">All projects</Link></li>
          </ul>
        </Section>
      </div></div>
    </article>
  );
}
