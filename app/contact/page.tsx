import type { Metadata } from "next";
import Link from "next/link";
import { Resume } from "@/components/ui/resume";
import { profile } from "@/content/profile";

export const metadata: Metadata = { title: "Contact", description: "How to reach Jaimie Ngu about robotics and automation roles." };

export default function Contact() {
  return (
    <div className="shell grid gap-x-16 gap-y-10 py-10 lg:grid-cols-[1.1fr_1fr] lg:py-14">
      <div>
        <h1 className="page-title">Contact</h1>
        <p className="font-display mt-6 max-w-[34ch] text-2xl leading-snug tracking-tight">{profile.seeking}</p>
        <p className="mt-4 text-lg">Graduating {profile.graduating}. {profile.citizenship}.</p>
      </div>
      <div className="cut on-dark p-6 sm:p-8">
        <h2 className="text-2xl font-medium">Where to find me</h2>
        <a className="btn btn-primary mt-5" href={profile.github}>Find me on GitHub</a>
        <p className="my-6 max-w-[48ch] text-muted-dark">An email address and other professional links will be added here once confirmed.</p>
        <div className="border-t border-titanium/40 pt-5"><Resume /></div>
        <p className="mt-3"><Link className="link" href="/recruiter">Open the recruiter view</Link></p>
      </div>
    </div>
  );
}
