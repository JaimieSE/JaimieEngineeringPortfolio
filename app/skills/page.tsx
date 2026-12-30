import type { Metadata } from "next";
import Link from "next/link";
import { incidentById } from "@/content/incidents";
import { projectBySlug } from "@/content/projects";
import { skillLevels, skills } from "@/content/skills";

export const metadata: Metadata = { title: "Skills", description: "Skills at their honest level, each linked to the projects and incidents where it was used." };

export default function Skills() {
  return (
    <div className="shell py-12 lg:py-16">
      <h1 className="text-5xl sm:text-7xl">Skills</h1>
      <p className="mt-5 max-w-[60ch] text-lg">Open a skill to see where I used it. The levels are my own assessment. A skill without a linked project says so.</p>
      {skillLevels.map(({ level, meaning }) => (
        <section key={level} className="mt-14 grid gap-6 lg:grid-cols-[18rem_1fr]">
          <div><h2 className="text-3xl">{level}</h2><p className="mt-2 text-muted">{meaning}</p></div>
          <ul className="border-t-2 border-carbon">
            {skills.filter((s) => s.level === level).map((s) => (
              <li key={s.id} id={s.id} className="scroll-mt-6 border-b border-titanium/50 target:border-l-4 target:border-l-signal target:pl-4">
                <details>
                  <summary className="flex min-h-14 cursor-pointer items-center justify-between text-lg after:text-2xl after:content-['+'] [[open]>&]:after:content-['−']">{s.name}</summary>
                  <div className="space-y-3 pb-5">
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
