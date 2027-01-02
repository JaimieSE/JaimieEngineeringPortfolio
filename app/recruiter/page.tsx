import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PrintButton } from "@/components/ui/print-button";
import { HeadlineStrip } from "@/components/home/headline-strip";
import { Resume } from "@/components/ui/resume";
import { profile } from "@/content/profile";
import { projectBySlug, projects } from "@/content/projects";
import { skills } from "@/content/skills";
import { ownershipLabel } from "@/lib/labels";
import type { Project } from "@/lib/types";

export const metadata: Metadata = { title: "Recruiter view", description: "Jaimie Ngu on one page: education, experience, selected projects, results and skills." };

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="grid gap-3 border-t border-titanium/50 py-6 md:grid-cols-[11rem_1fr] md:gap-8 print:grid-cols-[8rem_1fr] print:gap-4 print:py-1.5">
    <h2 className="text-xl font-semibold print:text-base">{title}</h2>
    <div className="space-y-3 print:space-y-1 print:leading-snug">{children}</div>
  </section>
);

/** Only the owner's own work is listed; each result says whose it is. */
const Case = ({ project: p, bullets }: { project: Project; bullets: number }) => (
  <article className="break-inside-avoid border-b border-titanium/50 pb-4 last-of-type:border-b-0 last-of-type:pb-0 print:pb-1">
    <h3 className="text-xl print:text-base"><Link className="link" href={`/projects/${p.slug}`}>{p.title}</Link></h3>
    <p className="text-sm text-muted">{[p.when, p.role, p.status].filter(Boolean).join("; ")}</p>
    <ul className="mt-2 list-disc space-y-1 pl-5 print:mt-0.5 print:space-y-0 leading-snug marker:text-signal">{p.work.filter((w) => w.owner === "mine").slice(0, bullets).map((w) => <li key={w.text}>{w.text}</li>)}</ul>
    {/* The internship's one result is already a bullet. */}
    {p.slug !== "innowave" && p.preview?.results.map((r) => <p key={r.label} className="mt-1.5 print:mt-0.5"><strong>{r.value}</strong> {r.label} <span className="text-sm text-muted">({ownershipLabel[r.owner]})</span></p>)}
  </article>
);

export default function Recruiter() {
  return (
    <div className="shell max-w-5xl py-10 print:py-0">
      <div className="flex flex-wrap items-start justify-between gap-6 pb-6">
        <div>
          <h1 className="text-5xl font-semibold print:text-3xl">{profile.name}</h1>
          <p className="mt-2 text-lg font-medium">Robotics, mechatronics and automation. Graduating {profile.graduating}.</p>
          <p className="mt-1 max-w-[62ch]">Looking for {profile.seeking[0].toLowerCase() + profile.seeking.slice(1)} {profile.citizenship}.</p>
        </div>
        <div className="no-print"><PrintButton /></div>
      </div>
      <section aria-label="Recorded results" className="border-t-2 border-carbon"><HeadlineStrip /></section>
      <Block title="Industrial experience"><Case project={projectBySlug("innowave")} bullets={4} /></Block>
      <Block title="Selected projects">
        {projects.filter((p) => p.tier !== "supporting" && p.slug !== "innowave").map((p) => <Case key={p.slug} project={p} bullets={3} />)}
      </Block>
      <Block title="Strongest skills">
        <p>{skills.filter((s) => s.level === "Solid").map((s) => s.name).join(", ")}.</p>
        <p className="no-print"><Link className="link" href="/skills">See the evidence, and the gaps</Link></p>
      </Block>
      <Block title="Education and leadership">
        <p><strong>{profile.degree}</strong>, {profile.school}. {profile.focus}.</p>
        <p>Exchanges: {profile.exchanges.map((e) => `${e.place} (${e.when})`).join("; ")}.</p>
        {profile.leadership.map((l) => <p key={l.title}><strong>{l.title}.</strong> {l.detail}</p>)}
      </Block>
      <Block title="Links">
        <p><a className="link" href={profile.github}>GitHub</a></p>
        <div className={profile.resume ? "" : "no-print"}><Resume /></div>
      </Block>
    </div>
  );
}
