import Link from "next/link";
import { profile } from "@/content/profile";
import { Nav } from "./nav";

export function Header() {
  return (
    <header className="relative z-20 border-b border-titanium/60 bg-ceramic">
      <div className="shell flex items-center justify-between gap-6">
        <Link href="/" className="flex min-h-16 items-center gap-3">
          <svg viewBox="0 0 34 22" aria-hidden className="h-4.5 fill-signal"><path d="M9 0h7L7 22H0zM27 0h7l-9 22h-7z" /></svg>
          <span className="font-display text-lg leading-none font-semibold tracking-tight">The Integration Lab</span>
          <span className="hidden border-l border-titanium pl-3 text-[0.95rem] leading-none sm:inline">{profile.name}</span>
        </Link>
        <Nav />
      </div>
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
