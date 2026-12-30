import Link from "next/link";
import { profile } from "@/content/profile";

const nav = [
  ["/projects", "Work"],
  ["/workbench", "Workbench"],
  ["/black-box", "Black Box"],
  ["/skills", "Skills"],
  ["/about", "About"],
  ["/contact", "Contact"],
  ["/recruiter", "Recruiter view"],
] as const;

export function Header() {
  return (
    <header className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-4">
      <Link href="/" className="font-display flex min-h-11 items-center text-lg font-medium">The Integration Lab</Link>
      <nav aria-label="Main">
        <ul className="flex flex-wrap gap-x-5 text-[0.95rem]">
          {nav.map(([href, label]) => (
            <li key={href}><Link href={href} className="flex min-h-11 items-center decoration-signal decoration-2 underline-offset-4 hover:underline">{label}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="on-dark">
      <div className="shell flex flex-wrap items-end justify-between gap-8 py-12">
        <div>
          <p className="font-display text-2xl">{profile.name}</p>
          <p className="mt-1 text-muted-dark">Singapore. Graduating {profile.graduating}.</p>
        </div>
        <ul className="flex flex-wrap gap-6">
          <li><a className="link" href={profile.github}>GitHub</a></li>
          <li><Link className="link" href="/contact">Contact</Link></li>
          <li><Link className="link" href="/recruiter">Recruiter view</Link></li>
        </ul>
      </div>
    </footer>
  );
}
