import type { Metadata } from "next";
import Link from "next/link";
import { ConceptImage, ConceptNote } from "@/components/project/concept-image";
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

const image: Partial<Record<StationId, string>> = { arena: "lite3", automation: "innowave", motion: "dallegs", electronics: "inverter" };

export default function Workbench() {
  return (
    <div className="shell py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h1 className="page-title">Workbench</h1>
          <p className="mt-4 max-w-[60ch] text-lg">The same projects, arranged by station. An optional 3D view of this room is planned; everything in it will also be listed here.</p>
        </div>
        <ConceptNote />
      </div>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {(Object.keys(about) as StationId[]).map((id, n) => {
          const slug = image[id];
          return (
            <li key={id} className={`cut on-dark flex flex-col ${slug ? "" : "md:col-span-2"}`}>
              {slug && <div className="relative aspect-[2/1] overflow-hidden after:absolute after:inset-x-0 after:bottom-0 after:h-1/2 after:bg-linear-to-t after:from-carbon"><ConceptImage slug={slug} eager={n < 2} /></div>}
              <div className={`grow p-5 sm:p-7 ${slug ? "flex flex-col pt-3! sm:pt-4!" : "grid gap-x-10 md:grid-cols-2"}`}>
                <div>
                  <h2 className="text-3xl font-medium">{stationLabel[id]}</h2>
                  <p className="mt-2 text-muted-dark">{about[id]}</p>
                </div>
                <ul className={`divide-y divide-titanium/40 ${slug ? "mt-auto pt-5" : "max-md:pt-5"}`}>
                  {projects.filter((p) => p.station === id).map((p) => (
                    <li key={p.slug}>
                      <Link href={`/projects/${p.slug}`} className="group flex min-h-12 items-center justify-between gap-4 py-2 leading-snug">
                        <span className="font-medium decoration-signal decoration-2 underline-offset-4 group-hover:underline">{p.title}</span>
                        <span className="shrink-0 text-sm text-muted-dark">{p.status}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
