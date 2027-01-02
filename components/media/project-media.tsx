import type { Media } from "@/lib/types";

/** Fills its positioned parent. Use `fit="contain"` for CAD and drawings, which must not be cropped. */
export function ProjectMedia({ media: m, eager = false, fit = "cover", className = "" }: { media: Media; eager?: boolean; fit?: "cover" | "contain"; className?: string }) {
  return <img src={m.src} alt={m.alt} width={m.width} height={m.height} loading={eager ? "eager" : "lazy"} className={`absolute inset-0 size-full ${fit === "cover" ? "object-cover" : "object-contain"} ${className}`} />;
}
