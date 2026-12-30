"use client";

import Link from "next/link";
import { type CSSProperties, useState } from "react";
import { DemoFrame } from "@/components/ui/demo-frame";
import { OwnershipTag } from "@/components/ui/ownership";
import { archEdges, archNodes, type ArchNode } from "@/content/architecture";
import { incidentById } from "@/content/incidents";
import { skills } from "@/content/skills";

const compute = ["camera", "pi", "nuc", "slam"];
const views: Record<string, (n: ArchNode) => boolean> = {
  "Whole system": () => true,
  Hardware: (n) => n.kind === "hardware",
  Software: (n) => n.kind === "software",
  "Designed by me": (n) => n.owner === "mine",
  "Computing load": (n) => compute.includes(n.id),
};
const byId = Object.fromEntries(archNodes.map((n) => [n.id, n]));

export function ArchitectureDiagram() {
  const [view, setView] = useState("Whole system");
  const [selectedId, setSelected] = useState("exploration");
  const node = byId[selectedId];
  const inputs = archEdges.filter((e) => e.to === selectedId);
  const outputs = archEdges.filter((e) => e.from === selectedId);

  return (
    <DemoFrame
      title="How the Lite3 system fits together"
      intro="Choose a part to see what it does, what it connects to and which work was mine."
      notice="A conceptual, functional view. It does not show exact ROS nodes, topics or message paths, and only the documented computing changes are described."
    >
      <div role="group" aria-label="Highlight" className="flex flex-wrap gap-2">
        {Object.keys(views).map((v) => <button key={v} type="button" className="btn" aria-pressed={v === view} onClick={() => setView(v)}>{v}</button>)}
      </div>
      <div className="mt-6 grid gap-8 xl:grid-cols-[1fr_21rem]">
        <div className="relative lg:h-[32rem]">
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 hidden size-full overflow-visible lg:block">
            {archEdges.map((e) => {
              const active = e.from === selectedId || e.to === selectedId;
              const points = [[byId[e.from].x, byId[e.from].y], ...(e.via ?? []), [byId[e.to].x, byId[e.to].y]];
              return <polyline key={e.from + e.to} points={points.join(" ")} vectorEffect="non-scaling-stroke" strokeWidth={active ? 3 : 1.5} className={`fill-none ${active ? "stroke-signal" : "stroke-titanium"}`} />;
            })}
          </svg>
          <ul className="grid grid-cols-2 gap-2 lg:block">
            {archNodes.map((n) => {
              const selected = n.id === selectedId;
              return (
                <li key={n.id} style={{ "--x": `${n.x}%`, "--y": `${n.y}%` } as CSSProperties} className="lg:absolute lg:top-(--y) lg:left-(--x) lg:w-[20%] lg:-translate-1/2">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelected(n.id)}
                    className={`flex h-full min-h-16 w-full items-center justify-center border-2 p-2 text-center text-sm leading-tight font-medium lg:h-auto ${selected ? "border-signal bg-signal text-carbon" : views[view](n) ? "border-ceramic bg-carbon-soft" : "border-dashed border-titanium/50 bg-carbon text-muted-dark"}`}
                  >
                    {n.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div aria-live="polite" className="border-t-4 border-signal pt-4">
          <h4 className="font-display text-2xl">{node.name}</h4>
          <div className="mt-2"><OwnershipTag owner={node.owner} /></div>
          <p className="mt-4">{node.purpose}</p>
          <p className="mt-4 text-sm text-muted-dark">My part</p>
          <p>{node.mine}</p>
          {inputs.length + outputs.length > 0 && (
            <>
              <p className="mt-4 text-sm text-muted-dark">Connections</p>
              <ul>
                {inputs.map((e) => <li key={e.from}>From {byId[e.from].name}: {e.label}</li>)}
                {outputs.map((e) => <li key={e.to}>To {byId[e.to].name}: {e.label}</li>)}
              </ul>
            </>
          )}
          {node.incidents.length > 0 && (
            <>
              <p className="mt-4 text-sm text-muted-dark">What went wrong here</p>
              <ul className="space-y-1">{node.incidents.map((id) => <li key={id}><Link className="link" href={`/black-box#${id}`}>{incidentById(id).title}</Link></li>)}</ul>
            </>
          )}
          <p className="mt-4 text-sm text-muted-dark">Related skills</p>
          <ul className="flex flex-wrap gap-x-4">{node.skills.map((id) => <li key={id}><Link className="link" href={`/skills#${id}`}>{skills.find((s) => s.id === id)!.name}</Link></li>)}</ul>
        </div>
      </div>
    </DemoFrame>
  );
}
