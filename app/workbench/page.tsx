import type { Metadata } from "next";
import Link from "next/link";
import { ProjectMedia } from "@/components/media/project-media";
import { ConceptNote } from "@/components/project/concept-image";
import { WorkbenchRoom } from "@/components/three/workbench-room";
import { mediaFor } from "@/content/media";
import { projects } from "@/content/projects";
import { stations } from "@/content/stations";
import { stationLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Workbench", description: "Projects arranged by the kind of bench they were built on." };

const stationMedia = stations.map(({ image = "" }) => mediaFor(image, "hero") ?? mediaFor(image, "preview"));
const allConcept = stationMedia.every((m) => !m || m.kind === "concept");

export default function Workbench() {
  return (
    <div className="shell py-10 lg:py-14">
      <h1 className="page-title">Workbench</h1>
      <p className="mt-4 mb-7 max-w-[60ch] text-lg">The same projects, arranged by the kind of bench they were built on. Walk the room, or use the list.</p>
      <WorkbenchRoom />
      <div className="mt-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
        <h2 className="text-3xl font-semibold sm:text-4xl">All stations</h2>
        {allConcept && <ConceptNote />}
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {stations.map(({ id, about }, i) => {
          const picture = stationMedia[i];
          return (
            <li key={id} className={`cut on-dark flex flex-col ${picture ? "" : "md:col-span-2"}`}>
              {picture && <div className="relative aspect-[2/1] overflow-hidden after:absolute after:inset-x-0 after:bottom-0 after:h-1/2 after:bg-linear-to-t after:from-carbon"><ProjectMedia media={picture} /></div>}
              <div className={`grow p-5 sm:p-7 ${picture ? "flex flex-col pt-3! sm:pt-4!" : "grid gap-x-10 md:grid-cols-2"}`}>
                <div>
                  <h3 className="text-3xl font-medium">{stationLabel[id]}</h3>
                  <p className="mt-2 text-muted-dark">{about}</p>
                  {picture && !allConcept && <p className="mt-2 text-sm text-muted-dark">Picture: {picture.caption}.</p>}
                </div>
                <ul className={`divide-y divide-titanium/40 ${picture ? "mt-auto pt-5" : "max-md:pt-5"}`}>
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
