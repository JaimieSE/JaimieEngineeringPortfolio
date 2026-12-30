import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/content/profile";

export const metadata: Metadata = { title: "About", description: "Jaimie Ngu: education, exchanges, experience, leadership and availability." };

export default function About() {
  return (
    <div className="shell py-12 lg:py-16">
      <h1 className="max-w-[18ch] text-5xl sm:text-7xl">I want to be the one who builds the automation.</h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="max-w-[62ch] space-y-5 text-lg">
          <p>I&apos;m {profile.name}. I&apos;m happiest merging hardware and software: making the code actually move the physical machine, and debugging when it doesn&apos;t.</p>
          <p>I&apos;m in the final year of a {profile.degree} at the {profile.school}. {profile.focus}. I graduate in {profile.graduating}.</p>
          <p>I&apos;m looking for a full-time fresh-graduate role in robotics or automation, and I&apos;m open to working abroad or remotely.</p>
          <p><Link className="link" href="/projects">See the work</Link></p>
        </div>
        <dl className="divide-y divide-titanium/50 border-y border-titanium/50">
          <div className="py-5"><dt className="font-display text-xl">Experience</dt><dd className="mt-2">Automation Engineer Intern, Innowave Tech Pte Ltd, Singapore. August 2025 to January 2026. <Link className="link" href="/projects/innowave">Read about it</Link></dd></div>
          <div className="py-5"><dt className="font-display text-xl">Exchanges</dt>{profile.exchanges.map((e) => <dd key={e.place} className="mt-2">{e.place}. {e.when}.</dd>)}</div>
          <div className="py-5"><dt className="font-display text-xl">Leadership and awards</dt>{profile.leadership.map((l) => <dd key={l.title} className="mt-2"><strong>{l.title}.</strong> {l.detail}</dd>)}</div>
        </dl>
      </div>
    </div>
  );
}
