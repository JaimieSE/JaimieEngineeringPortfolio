import { OwnershipTag } from "@/components/ui/ownership";
import type { Media, MediaKind } from "@/lib/types";
import { ProjectMedia } from "./project-media";

const kindLabel: Record<Exclude<MediaKind, "concept">, string> = { photo: "Photo", video: "Video", "cad-image": "CAD picture", drawing: "Drawing", screenshot: "Screenshot" };

/** One picture or video that always says what it is. Only landscape photos and renders are cropped to the frame. */
export function MediaFigure({ media: m, eager }: { media: Media; eager?: boolean }) {
  const crop = (m.kind === "photo" || m.kind === "concept") && m.width > m.height;
  return (
    <figure>
      <div className={`relative aspect-[16/10] overflow-hidden ${crop ? "cut" : ""} ${m.kind === "drawing" || m.kind === "cad-image" ? "border border-titanium/60 bg-[#fff]" : "bg-carbon"}`}><ProjectMedia media={m} eager={eager} fit={crop ? "cover" : "contain"} /></div>
      {m.kind === "concept"
        ? <figcaption className="mt-2 text-sm text-muted">Concept render, not project hardware, a photo or CAD.</figcaption>
        : <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-sm text-muted"><span><span className="font-medium text-carbon">{kindLabel[m.kind]}</span>. {m.caption}</span><OwnershipTag owner={m.owner} /></figcaption>}
    </figure>
  );
}
