"use client";

import { useState } from "react";
import { AssemblyInspector } from "@/components/assembly/assembly-inspector";
import { Instrument } from "@/components/ui/instrument";
import { OwnershipTag } from "@/components/ui/ownership";
import { assemblies } from "@/content/assemblies";
import type { Ownership } from "@/lib/types";
import arm from "@/public/images/dallegs/arm.webp";
import body from "@/public/images/dallegs/body.webp";
import brush from "@/public/images/dallegs/brush.webp";
import whole from "@/public/images/dallegs/whole.webp";

interface Part { id: string; name: string; image: { src: string }; alt: string; text: string; owner: Ownership; credit?: string }

const parts: Part[] = [
  { id: "whole", name: "Whole robot", image: whole, owner: "team", text: "A suspended robot for walls with ledges. It carries a brush on an extending arm.", alt: "CAD picture of the whole robot: a box-shaped body on four curved legs, with an arm underneath that ends in a wide roller brush.", credit: "My winch motion, wiring and embedded work are not shown in this model." },
  { id: "body", name: "Body", image: body, owner: "teammate", text: "The suspended base of the robot. It carries the brush arm.", alt: "CAD picture of the body: a vented box on a square base with four curved legs." },
  { id: "arm", name: "Arm", image: arm, owner: "team", text: "Extends outwards and pivots, so the brush can stay on the wall and reach both the top and the underside of a ledge.", alt: "CAD picture of the arm: a motor on a tapered housing, with a rod extending from it through three clamps." },
  { id: "brush", name: "Brush", image: brush, owner: "team", text: "A rotating brush with a water nozzle behind it. Springs keep the brush in contact with an uneven wall.", alt: "CAD picture of the brush module: a wide roller in a metal frame, with spring mounts at the end and a nozzle on top." },
];

/** Label and target positions on the whole-robot picture, in percent. */
const pins: Record<string, { label: [number, number]; target: [number, number] }> = {
  body: { label: [52, 14], target: [33, 24] },
  arm: { label: [34, 77], target: [44, 50] },
  brush: { label: [82, 38], target: [76, 66] },
};

export function DallegsAssembly() {
  const { dallegs } = assemblies;
  return dallegs ? <AssemblyInspector assembly={dallegs} fallback={<DallegsPictures />} /> : <DallegsPictures />;
}

function DallegsPictures() {
  const [id, setId] = useState("whole");
  const part = parts.find((p) => p.id === id)!;
  return (
    <Instrument
      title="Robot assembly"
      subtitle="The team's CAD model, whole and in its three main parts."
      noticeTitle="Team CAD"
      notice="Pictures of the CAD model made by the project team. The parts are not drawn to one scale, and the 3D file is not included."
    >
      <div role="group" aria-label="Part" className="on-dark mb-4 flex flex-wrap bg-transparent! pt-px pl-px">
        {parts.map((p) => <button key={p.id} type="button" className="seg" aria-pressed={p === part} onClick={() => setId(p.id)}>{p.name}</button>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="relative grid place-items-center overflow-hidden border border-[#323a40] bg-[#fff]">
          <div className="relative aspect-[4/3] w-full max-w-[52rem]">
            <img src={part.image.src} alt={part.alt} width={1140} height={855} loading="lazy" className="absolute inset-0 size-full" />
            {id === "whole" && (
              <>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
                  {Object.entries(pins).map(([k, { label, target }]) => <path key={k} d={`M${label}L${target}`} className="stroke-carbon" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />)}
                </svg>
                {Object.entries(pins).map(([k, { label: [x, y], target }]) => (
                  <span key={k}>
                    <span aria-hidden className="absolute size-3 -translate-1/2 border-2 border-white bg-signal" style={{ left: `${target[0]}%`, top: `${target[1]}%` }} />
                    <button type="button" className="absolute min-h-11 -translate-1/2 border-b-4 border-signal bg-carbon px-4 font-medium text-ceramic transition-colors hover:bg-carbon-soft" style={{ left: `${x}%`, top: `${y}%` }} onClick={() => setId(k)}>{parts.find((p) => p.id === k)!.name}</button>
                  </span>
                ))}
              </>
            )}
          </div>
        </div>
        <div aria-live="polite" className="panel p-5 sm:p-6">
          <h4 className="font-display text-2xl leading-tight font-medium tracking-tight">{part.name}</h4>
          <div className="mt-3"><OwnershipTag owner={part.owner} /></div>
          <p className="mt-4">{part.text}</p>
          {part.credit && <p className="mt-4 border-t border-[#323a40] pt-4 text-sm text-muted-dark">{part.credit}</p>}
        </div>
      </div>
    </Instrument>
  );
}
