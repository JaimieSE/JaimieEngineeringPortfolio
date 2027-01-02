import type { Media } from "@/lib/types";

/** Photos and renders may be cropped to fill a card. CAD, drawings and screenshots are shown whole, and CAD needs a white ground. */
export const cardFit = (m: Media) => (m.kind === "photo" || m.kind === "concept" ? { fit: "cover", ground: "bg-carbon" } as const : { fit: "contain", ground: m.kind === "screenshot" ? "bg-carbon" : "bg-[#fff]" } as const);

/** Fills its positioned parent and carries no label: show the caption next to it, or use MediaFigure. Use `fit="contain"` for CAD and drawings, which must not be cropped. */
export function ProjectMedia({ media: m, eager = false, fit = "cover", className = "" }: { media: Media; eager?: boolean; fit?: "cover" | "contain"; className?: string }) {
  const fill = `absolute inset-0 size-full ${fit === "cover" ? "object-cover" : "object-contain"} ${className}`;
  if (m.kind === "video") return <video src={m.src} poster={m.poster} aria-label={m.alt} width={m.width} height={m.height} controls playsInline preload="none" className={fill} />;
  return <img src={m.src} alt={m.alt} width={m.width} height={m.height} loading={eager ? "eager" : "lazy"} className={fill} />;
}
