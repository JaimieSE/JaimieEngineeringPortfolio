import { ProjectMedia } from "@/components/media/project-media";
import { media } from "@/content/media";

const conceptFor = (slug: string) => media.find((m) => m.project === slug && m.kind === "concept");

export const hasImage = (slug: string) => !!conceptFor(slug);

/** Decorative: the visible caption or note on the page says it is a concept render. */
export function ConceptImage({ slug, ...props }: { slug: string; eager?: boolean; className?: string }) {
  const concept = conceptFor(slug);
  return concept && <ProjectMedia media={concept} {...props} />;
}

export const ConceptNote = () => <p className="text-sm text-muted">Images are concept renders, not project hardware, photos or CAD.</p>;
