import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/content/projects";
import { stationLabel } from "@/lib/labels";
import type { StationId } from "@/lib/types";

export const metadata: Metadata = { title: "Workbench", description: "Projects arranged by the kind of bench they were built on." };

const about: Record<StationId, string> = {
  arena: "Navigation, mapping, sensor integration and safety.",
  automation: "Diagnostics, enclosures and measurement.",
  motion: "Winches, G-code and embedded motion.",
  electronics: "Power, renewables and RF.",
  software: "Bots, retrieval and hackathon builds.",
};

export default function Workbench() {
  return (
    <div className="shell py-12 lg:py-16">
      <h1 className="text-5xl sm:text-7xl">Workbench</h1>
      <p className="mt-5 max-w-[60ch] text-lg">The same projects, arranged by station. An optional 3D view of this room is planned; everything in it will also be listed here.</p>
      <ul className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-2">
        {(Object.keys(about) as StationId[]).map((id) => (
          <li key={id} className="border-t-2 border-carbon pt-4">
            <h2 className="text-3xl">{stationLabel[id]}</h2>
            <p className="mt-2 text-muted">{about[id]}</p>
            <ul className="mt-4 space-y-2">{projects.filter((p) => p.station === id).map((p) => <li key={p.slug}><Link className="link" href={`/projects/${p.slug}`}>{p.title}</Link></li>)}</ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
