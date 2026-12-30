import type { Metadata } from "next";
import Link from "next/link";
import { Resume } from "@/components/ui/resume";
import { profile } from "@/content/profile";

export const metadata: Metadata = { title: "Contact", description: "How to reach Jaimie Ngu about robotics and automation roles." };

export default function Contact() {
  return (
    <div className="shell py-12 lg:py-16">
      <h1 className="text-5xl sm:text-7xl">Contact</h1>
      <p className="mt-6 max-w-[56ch] text-lg">{profile.seeking} Graduating {profile.graduating}.</p>
      <a className="btn btn-primary my-8" href={profile.github}>Find me on GitHub</a>
      <p className="mb-3 text-sm">An email address and other professional links will be added here once confirmed.</p>
      <Resume />
      <p className="mt-6"><Link className="link" href="/recruiter">Open the recruiter view</Link></p>
    </div>
  );
}
