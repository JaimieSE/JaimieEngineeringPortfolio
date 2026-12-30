import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/content/profile";

export const metadata: Metadata = { title: "About", description: "Jaimie Ngu: education, exchanges, experience, leadership and availability." };

export default function About() {
  return (
    <div className="shell py-10 lg:py-14">
      <h1 className="page-title max-w-[18ch]">I want to be the one who builds the automation.</h1>
      <div className="mt-9 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="max-w-[58ch] space-y-5 text-lg leading-relaxed">
          <p className="font-display text-2xl leading-snug tracking-tight">I&apos;m {profile.name}. I&apos;m happiest merging hardware and software: making the code actually move the physical machine, and debugging when it doesn&apos;t.</p>
          <p>I&apos;m in the final year of a {profile.degree} at the {profile.school}. {profile.focus}. I graduate in {profile.graduating}.</p>
          <p>I&apos;m looking for a full-time fresh-graduate role in robotics or automation, and I&apos;m open to working abroad or remotely.</p>
          <p className="flex flex-wrap gap-3 pt-3"><Link className="btn btn-primary" href="/projects">See the work</Link><Link className="btn" href="/contact">Contact</Link></p>
        </div>
        <dl className="cut on-dark divide-y divide-titanium/40 self-start px-6 py-3 sm:px-8">
          <div className="py-5"><dt className="text-sm text-muted-dark">Experience</dt><dd className="mt-2">Automation Engineer Intern, Innowave Tech Pte Ltd, Singapore. August 2025 to January 2026. <Link className="link" href="/projects/innowave">Read about it</Link></dd></div>
          <div className="py-5"><dt className="text-sm text-muted-dark">Exchanges</dt>{profile.exchanges.map((e) => <dd key={e.place} className="mt-2">{e.place}. {e.when}.</dd>)}</div>
          <div className="py-5"><dt className="text-sm text-muted-dark">Leadership and awards</dt>{profile.leadership.map((l) => <dd key={l.title} className="mt-2"><strong>{l.title}.</strong> {l.detail}</dd>)}</div>
        </dl>
      </div>
    </div>
  );
}
