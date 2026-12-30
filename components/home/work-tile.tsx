import Link from "next/link";
import dallegs from "@/public/images/concept/dallegs.webp";
import innowave from "@/public/images/concept/innowave.webp";
import inverter from "@/public/images/concept/inverter.webp";
import lite3 from "@/public/images/concept/lite3.webp";
import mazda from "@/public/images/concept/mazda-counter.webp";
import { projectBySlug } from "@/content/projects";

const images: Record<string, { src: string }> = { lite3, innowave, dallegs, inverter, "mazda-counter": mazda };

export function WorkTile({ slug, className = "", size = "text-2xl" }: { slug: string; className?: string; size?: string }) {
  const p = projectBySlug(slug);
  return (
    <li className={className}>
      <Link href={`/projects/${slug}`} className="cut group relative flex h-full flex-col overflow-hidden bg-carbon text-ceramic outline-offset-[-6px]!">
        <span className="relative block aspect-[16/9] min-h-0 grow overflow-hidden after:absolute after:inset-x-0 after:bottom-0 after:h-1/3 after:bg-linear-to-t after:from-carbon after:to-transparent">
          <img src={images[slug].src} alt="" loading="lazy" width={1600} height={1000} className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        </span>
        <span className="relative p-5 pt-3 sm:p-7 sm:pt-4">
          <span className="flex items-center gap-2.5 text-sm"><span aria-hidden className="h-4 w-1.5 -skew-x-[22deg] bg-signal" />{p.title}</span>
          <span className={`font-display mt-2 block leading-[1.05] font-medium tracking-tight ${size}`}>{p.headline}</span>
          <span className="mt-2.5 block max-w-[54ch] text-[0.95rem] leading-snug text-[#cdd2d3]">{p.summary}</span>
          <span className="mt-4 flex items-center justify-between gap-4 border-t border-titanium/50 pt-3 text-sm">
            <span>{p.status}</span>
            <span className="font-medium underline decoration-signal decoration-2 underline-offset-4 group-hover:decoration-4">View project</span>
          </span>
        </span>
      </Link>
    </li>
  );
}
