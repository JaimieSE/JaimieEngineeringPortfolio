"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const items = [
  ["/projects", "Work"],
  ["/workbench", "Workbench"],
  ["/black-box", "Black Box"],
  ["/skills", "Skills"],
  ["/about", "About"],
  ["/contact", "Contact"],
  ["/recruiter", "Recruiter view"],
] as const;

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Main" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-2.5 font-medium lg:hidden">
        <svg viewBox="0 0 20 14" aria-hidden className="h-3.5 fill-none stroke-current" strokeWidth={2}><path d={open ? "M3 0l14 14M17 0L3 14" : "M0 2h20M0 12h20"} /></svg>
        {open ? "Close" : "Menu"}
      </button>
      <ul id="main-nav" className={`${open ? "block" : "hidden"} absolute inset-x-0 top-full border-b-2 border-carbon bg-ceramic px-5 pb-4 lg:static lg:flex lg:gap-7 lg:border-0 lg:p-0`}>
        {items.map(([href, label]) => {
          const active = path.startsWith(href);
          return (
            <li key={href} className="max-lg:border-t max-lg:border-titanium/50">
              <Link href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className="relative flex min-h-12 items-center text-[0.95rem] after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-signal after:transition-transform hover:after:scale-x-100 aria-[current]:font-medium aria-[current]:after:scale-x-100 lg:min-h-16 lg:after:bottom-3.5">{label}</Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
