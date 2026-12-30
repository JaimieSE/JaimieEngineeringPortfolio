"use client";

import Link from "next/link";
import { useQuery } from "@/components/ui/use-query";
import small from "@/public/images/concept/quadruped-1000.webp";
import large from "@/public/images/concept/quadruped-2000.webp";

/** Anchor on the render and label position, both in percent of the image box. */
const parts = [
  { node: "lidar", name: "LiDAR", role: "Maps the space", anchor: [42, 14.5], label: [17, 5.5], side: "right" },
  { node: "camera", name: "RGB-D camera", role: "Colour and depth", anchor: [27.5, 37.5], label: [4, 25], side: "right" },
  { node: "nuc", name: "Computing", role: "NUC and Raspberry Pi", anchor: [62, 21.5], label: [73, 5.5], side: "left" },
  { node: "locomotion", name: "Legs", role: "Motion and odometry", anchor: [78, 52.5], label: [81, 39], side: "left" },
] as const;

const labelStyle = "group absolute block w-max border-b-2 border-carbon pb-1 text-sm leading-tight transition-colors hover:border-signal";

export function AnnotatedRobot({ mode, dark = false }: { mode: "link" | "select"; dark?: boolean }) {
  const [, setNode] = useQuery("node");
  const show = (id: string) => {
    setNode(id);
    document.getElementById("architecture")?.scrollIntoView();
  };
  return (
    <figure className="relative">
      <div className="relative aspect-[4/3]">
        <picture>
          <source media="(max-width: 640px)" srcSet={small.src} />
          <img src={large.src} width={2000} height={1500} fetchPriority="high" alt="Concept render of a four-legged robot carrying a domed LiDAR, a depth camera and a finned computer." className="absolute inset-0 size-full object-contain" />
        </picture>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 hidden size-full overflow-visible md:block">
          {parts.map(({ node, anchor: [ax, ay], label: [lx, ly], side }) => (
            <polyline key={node} points={`${ax},${ay} ${side === "right" ? lx + 21 : lx - 2},${ly + 6.35} ${side === "right" ? lx + 1 : lx + 6},${ly + 6.35}`} vectorEffect="non-scaling-stroke" strokeWidth={1.25} className={`fill-none ${dark ? "stroke-ceramic" : "stroke-carbon"}`} />
          ))}
        </svg>
        <ul className="hidden md:block">
          {parts.map(({ node, name, role, anchor: [ax, ay], label: [lx, ly] }) => {
            const content = <><strong className="block font-medium group-hover:underline">{name}</strong><span className={dark ? "text-muted-dark" : "text-muted"}>{role}</span></>;
            const position = { left: `min(${lx}%, calc(100% - 10rem))`, bottom: `${100 - ly - 6.5}%` };
            const className = `${labelStyle} ${dark ? "border-ceramic" : ""}`;
            return (
              <li key={node}>
                <span aria-hidden className="absolute size-2.5 -translate-1/2 rounded-full bg-signal ring-3 ring-signal/25" style={{ left: `${ax}%`, top: `${ay}%` }} />
                {mode === "link"
                  ? <Link href={`/projects/lite3?node=${node}#architecture`} className={className} style={position}>{content}</Link>
                  : <button type="button" onClick={() => show(node)} className={`${className} text-left`} style={position}>{content}</button>}
              </li>
            );
          })}
        </ul>
      </div>
      <figcaption className={`text-sm md:absolute md:right-0 md:-bottom-1 ${dark ? "text-muted-dark" : "text-muted"}`}>Concept render of a generic quadruped, not the Lite3.</figcaption>
    </figure>
  );
}
