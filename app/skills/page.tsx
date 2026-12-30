import type { Metadata } from "next";
import Link from "next/link";
import { incidentById } from "@/content/incidents";
import { projectBySlug } from "@/content/projects";
import { skillLevels, skills } from "@/content/skills";

export const metadata: Metadata = { title: "Skills", description: "Skills at their honest level, each linked to the projects and incidents where it was used." };

const short: Record<string, string> = { lite3: "Lite3", innowave: "Innowave", dallegs: "DalLegs", inverter: "Inverter", hive: "The Hive", pdfbot: "PDFbot" };

export default function Skills() {
  return (
    <div className="shell py-10 lg:py-14">
      <h1 className="page-title">Skills</h1>
      <p className="mt-4 max-w-[60ch] text-lg">Open a skill to see where I used it. The levels are my own assessment. A skill without a linked project says so.</p>
      {skillLevels.map(({ level, meaning }) => (
        <section key={level} className="mt-12 grid gap-x-10 gap-y-5 lg:grid-cols-[16rem_1fr]">
          <div className="lg:sticky lg:top-6 lg:self-start"><h2 className="text-3xl font-semibold">{level}</h2><p className="mt-2 text-muted">{meaning}</p></div>
          <ul className="border-t-2 border-carbon">
            {skills.filter((s) => s.level === level).map((s) => (
              <li key={s.id} id={s.id} className="scroll-mt-6 border-b border-titanium/50 target:bg-[#fbfaf6] target:shadow-[inset_4px_0_var(--color-signal)] target:pl-5">
                <details>
                  <summary className="grid min-h-14 cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-6 py-2.5 transition-colors hover:bg-[#fbfaf6] sm:grid-cols-[1fr_1.2fr_auto] [&::-webkit-details-marker]:hidden">
                    <span className="text-lg leading-snug font-medium">{s.name}</span>
                    <span className="text-sm leading-snug text-muted max-sm:col-start-1 max-sm:row-start-2">{s.evidence.map((e) => short[e.project]).join(", ") || (level === "Weak or none" ? "" : "No linked project")}</span>
                    <svg viewBox="0 0 16 16" aria-hidden className="mr-1 size-4 fill-none stroke-carbon transition-transform max-sm:col-start-2 max-sm:row-start-1 [[open]_&]:rotate-180" strokeWidth={2}><path d="M2 5l6 6 6-6" /></svg>
                  </summary>
                  <div className="space-y-3 pt-1 pb-6">
                    {s.note && <p>{s.note}</p>}
                    {s.evidence.map((e) => { const p = projectBySlug(e.project); return <p key={e.project}><Link className="link" href={`/projects/${p.slug}`}>{p.title}</Link><br />{e.how} <span className="text-muted">Role: {p.role}.</span></p>; })}
                    {s.incidents?.map((id) => <p key={id}>Incident: <Link className="link" href={`/black-box#${id}`}>{incidentById(id).title}</Link></p>)}
                    {!s.evidence.length && level !== "Weak or none" && <p className="text-muted">No portfolio project is linked to this skill yet.</p>}
                    {!s.evidence.length && !s.note && level === "Weak or none" && <p>Not something I can claim yet.</p>}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
