import dallegs from "@/public/images/concept/dallegs.webp";
import innowave from "@/public/images/concept/innowave.webp";
import inverter from "@/public/images/concept/inverter.webp";
import lite3 from "@/public/images/concept/lite3.webp";
import mazda from "@/public/images/concept/mazda-counter.webp";

const images: Record<string, { src: string }> = { lite3, innowave, dallegs, inverter, "mazda-counter": mazda };

export const hasImage = (slug: string) => slug in images;

/** Decorative: the visible caption or note on the page says it is a concept render. */
export function ConceptImage({ slug, eager = false, className = "" }: { slug: string; eager?: boolean; className?: string }) {
  return <img src={images[slug].src} alt="" loading={eager ? "eager" : "lazy"} width={1600} height={1000} className={`absolute inset-0 size-full object-cover ${className}`} />;
}

export const ConceptNote = () => <p className="text-sm text-muted">Images are concept renders, not project hardware, photos or CAD.</p>;
