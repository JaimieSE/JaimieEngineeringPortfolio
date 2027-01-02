import Link from "next/link";
import { cardFit, ProjectMedia } from "@/components/media/project-media";
import { Slash } from "@/components/project/slash";
import { mediaFor } from "@/content/media";
import { projectBySlug } from "@/content/projects";

export function WorkTile({ slug, className = "", size = "text-2xl" }: { slug: string; className?: string; size?: string }) {
  const p = projectBySlug(slug);
  const media = mediaFor(slug, "preview")!;
  const { fit, ground } = cardFit(media);
  return (
    <li className={className}>
      <Link href={`/projects/${slug}`} className="cut group relative flex h-full flex-col overflow-hidden bg-carbon text-ceramic outline-offset-[-6px]!">
        <span className={`relative block aspect-[16/9] min-h-0 grow overflow-hidden ${ground}`}>
          <ProjectMedia media={media} fit={fit} className="transition-transform duration-500 group-hover:scale-[1.03]" />
        </span>
        <span className="relative p-5 pt-3 sm:p-7 sm:pt-4">
          <span className="mb-3 block text-sm text-muted-dark">{media.caption}</span>
          <span className="flex items-center gap-2.5 text-sm"><Slash />{p.title}</span>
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
