import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Glyph } from "@/components/project/glyph";
import { Lite3Hero } from "@/components/project/lite3-hero";
import { Timeline } from "@/components/project/timeline";
import { demos } from "@/components/simulations";
import { Statements } from "@/components/ui/ownership";
import { incidents } from "@/content/incidents";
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
    <section id={id} className="py-10 lg:py-14">
      <h2 className="mb-6 text-3xl sm:text-4xl">{title}</h2>
      {children}
    </section>
  );
}

const Bullets = ({ items }: { items: string[] }) => <ul className="max-w-[68ch] list-disc space-y-2 pl-5 marker:text-signal">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

export default async function ProjectPage({ params }: Props) {
  const p = projectBySlug((await params).slug);
  const related = (p.related ?? []).map(projectBySlug);
  const ownIncidents = incidents.filter((i) => i.project === p.slug);
  const ownSkills = skills.filter((s) => s.evidence.some((e) => e.project === p.slug));
  const facts = [["Role", p.role], ["Team", p.team], ["When", p.when], ["Status", p.status]].filter(([, v]) => v);

  return (
    <article>
      {p.slug === "lite3" ? <><Lite3Hero /><div id="architecture" className="shell scroll-mt-4 pt-6"><Architecture /></div></> : (
      <header className="border-b-2 border-carbon">
        <div className="shell grid items-end gap-10 py-14 lg:grid-cols-[1.5fr_1fr] lg:py-24">
          <div>
            <p className="text-lg">{p.title}</p>
            <h1 className="mt-3 text-[clamp(2.75rem,7vw,6rem)]">{p.headline}</h1>
            <p className="mt-6 max-w-[58ch] text-lg">{p.summary}</p>
          </div>
          <div>
            {p.tier === "core" && <figure className="mb-8"><Glyph slug={p.slug} /><figcaption className="mt-2 text-sm text-muted">Illustrative schematic, not project CAD.</figcaption></figure>}
            <dl className="divide-y divide-titanium/50 border-y border-titanium/50">
              {facts.map(([term, detail]) => <div key={term} className="grid grid-cols-[5rem_1fr] gap-4 py-3"><dt className="text-muted">{term}</dt><dd>{detail}</dd></div>)}
            </dl>
          </div>
        </div>
      </header>
      )}

      <div className="shell py-6">
        {p.problem && <Section title="The problem"><p className="max-w-[60ch] text-xl leading-relaxed">{p.problem}</p></Section>}
        <Section title="Who did what" id="work"><Statements items={p.work} /></Section>
        {p.demos && (
          <Section title="Explore it">
            <div className="space-y-10">{p.demos.filter((id) => id !== "architecture").map((id) => { const Demo = demos[id]; return <div key={id} id={id}><Demo /></div>; })}</div>
          </Section>
        )}
        {p.decisions && (
          <Section title="Engineering decisions">
            <dl className="grid gap-x-12 gap-y-8 md:grid-cols-2">
              {p.decisions.map((d) => <div key={d.title} className="border-t-2 border-carbon pt-4"><dt className="font-display text-xl">{d.title}</dt><dd className="mt-2 max-w-[55ch]">{d.why}</dd></div>)}
            </dl>
          </Section>
        )}
        {ownIncidents.length > 0 && (
          <Section title="From the Black Box">
            <ul className="divide-y divide-titanium/50 border-y border-titanium/50">
              {ownIncidents.map((i) => <li key={i.id} className="py-4"><Link className="link font-display text-xl" href={`/black-box#${i.id}`}>{i.title}</Link><p className="mt-1">{i.symptom}</p></li>)}
            </ul>
          </Section>
        )}
        {p.results && <Section title="Results" id="results"><Statements items={p.results} /></Section>}
        {p.limits && <Section title="Limits"><Bullets items={p.limits} /></Section>}
        {p.lessons && <Section title="What I took from it"><Bullets items={p.lessons} /></Section>}
        {p.stages && <Section title="Stages of the work"><Timeline stages={p.stages} /></Section>}
        {ownSkills.length > 0 && (
          <Section title="Skills used">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">{ownSkills.map((s) => <li key={s.id}><Link className="link" href={`/skills#${s.id}`}>{s.name}</Link></li>)}</ul>
          </Section>
        )}
        <Section title="Related projects">
          <ul className="space-y-2 text-lg">
            {related.map((r) => <li key={r.slug}><Link className="link" href={`/projects/${r.slug}`}>{r.title}</Link></li>)}
            <li><Link className="link" href="/projects">All projects</Link></li>
          </ul>
        </Section>
      </div>
    </article>
  );
}
