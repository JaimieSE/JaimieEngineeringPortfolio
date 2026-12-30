import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PrintButton } from "@/components/ui/print-button";
import { HeadlineStrip } from "@/components/home/headline-strip";
import { OwnershipTag } from "@/components/ui/ownership";
import { Resume } from "@/components/ui/resume";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { skillLevels, skills } from "@/content/skills";

export const metadata: Metadata = { title: "Recruiter view", description: "Jaimie Ngu on one page: education, experience, selected projects, results and skills." };

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="grid gap-3 border-t border-titanium/50 py-6 md:grid-cols-[11rem_1fr] md:gap-8 print:grid-cols-[8rem_1fr] print:gap-4 print:py-2.5">
    <h2 className="text-xl font-semibold print:text-base">{title}</h2>
    <div className="space-y-3">{children}</div>
  </section>
);

export default function Recruiter() {
  return (
    <div className="shell max-w-5xl py-10 print:py-0">
      <div className="flex flex-wrap items-start justify-between gap-6 pb-6">
        <div>
          <h1 className="text-5xl font-semibold print:text-3xl">{profile.name}</h1>
          <p className="mt-2 text-lg">Robotics, mechatronics and automation. {profile.citizenship}.</p>
        </div>
        <div className="no-print"><PrintButton /></div>
      </div>
      <section aria-label="Recorded results" className="border-t-2 border-carbon"><HeadlineStrip /></section>
      <Block title="Looking for">
        <p>{profile.seeking}</p>
        <p>{profile.roles.join(", ")}.</p>
      </Block>
      <Block title="Education">
        <p><strong>{profile.degree}</strong>, {profile.school}. {profile.focus}. Graduating {profile.graduating}.</p>
        <p>Exchanges: {profile.exchanges.map((e) => `${e.place} (${e.when})`).join("; ")}.</p>
      </Block>
      <Block title="Experience and projects">
        {projects.filter((p) => p.tier !== "supporting").map((p) => (
          <article key={p.slug} className="break-inside-avoid border-b border-titanium/50 pb-5 last-of-type:border-b-0 print:pb-2">
            <h3 className="text-xl print:text-base"><Link className="link" href={`/projects/${p.slug}`}>{p.title}</Link></h3>
            <p className="text-sm text-muted">{[p.when, p.team, p.role, p.status].filter(Boolean).join("; ")}</p>
            <div className="mt-2"><OwnershipTag owner="mine" /></div>
            <ul className="mt-1 list-disc space-y-1 pl-5 leading-snug marker:text-signal">{p.work.filter((w) => w.owner === "mine").slice(0, 4).map((w) => <li key={w.text}>{w.text}</li>)}</ul>
            {p.results?.map((r) => <p key={r.text} className="mt-2 print:mt-1"><OwnershipTag owner={r.owner} />: {r.text}</p>)}
          </article>
        ))}
        <p>Also: {projects.filter((p) => p.tier === "supporting").map((p, i) => <span key={p.slug}>{i > 0 && ", "}<Link className="link" href={`/projects/${p.slug}`}>{p.title}</Link></span>)}.</p>
      </Block>
      <Block title="Skills">
        {skillLevels.filter((l) => l.level !== "Weak or none").map(({ level }) => <p key={level}><strong>{level}:</strong> {skills.filter((s) => s.level === level).map((s) => s.name).join(", ")}.</p>)}
        <p className="no-print"><Link className="link" href="/skills">See the evidence, and the gaps</Link></p>
      </Block>
      <Block title="Leadership and awards">
        {profile.leadership.map((l) => <p key={l.title}><strong>{l.title}.</strong> {l.detail}</p>)}
      </Block>
      <Block title="Links">
        <p><a className="link" href={profile.github}>GitHub</a></p>
        <div className={profile.resume ? "" : "no-print"}><Resume /></div>
      </Block>
    </div>
  );
}
