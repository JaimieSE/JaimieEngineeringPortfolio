"use client";

import Link from "next/link";
import { type CSSProperties, useRef, useState } from "react";
import { Instrument } from "@/components/ui/instrument";
import { OwnershipTag } from "@/components/ui/ownership";
import { useQuery } from "@/components/ui/use-query";
import { archEdges, archGroups, archNodes, type ArchNode } from "@/content/architecture";
import { incidentById } from "@/content/incidents";
import { skills } from "@/content/skills";
import type { Ownership } from "@/lib/types";
import { NodeIcon } from "./node-icon";

const compute = ["camera", "pi", "nuc", "slam"];
const views: Record<string, (n: ArchNode) => boolean> = {
  "Whole system": () => true,
  Hardware: (n) => n.kind === "hardware",
  Software: (n) => n.kind === "software",
  "My design": (n) => n.owner === "mine",
  "Computing load": (n) => compute.includes(n.id),
};
const byId = Object.fromEntries(archNodes.map((n) => [n.id, n]));
const shortOwner: Partial<Record<Ownership, string>> = { mine: "My design", teammate: "Teammate", external: "External" };
const edgeMark: Partial<Record<Ownership, string>> = { mine: "bg-signal", teammate: "bg-ceramic", external: "bg-mint" };

const percent = (n: number) => `${n}%`;

function heading([[x1, y1], [x2, y2]]: [number, number][]) {
  if (x1 !== x2) return x2 > x1 ? 0 : 180;
  return y2 > y1 ? 90 : -90;
}

export function ArchitectureDiagram() {
  const [view, setView] = useState("Whole system");
  const [query, setSelected] = useQuery("node");
  const panel = useRef<HTMLDivElement>(null);
  const node = byId[query] ?? byId.exploration;
  const select = (id: string) => {
    setSelected(id);
    // On stacked layouts the details sit below the parts, so bring them into view.
    if (matchMedia("(max-width: 79.99rem)").matches) panel.current?.scrollIntoView({ block: "nearest" });
  };
  const inputs = archEdges.filter((e) => e.to === node.id);
  const outputs = archEdges.filter((e) => e.from === node.id);
  const linked = new Set([...inputs.map((e) => e.from), ...outputs.map((e) => e.to)]);

  return (
    <Instrument
      heading="h2"
      title="System inspector"
      subtitle="Select a part to trace what feeds it, what it drives and which work was mine."
      legend={
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {(["mine", "teammate", "external"] as const).map((o) => (
            <li key={o} className="flex items-center gap-2"><span aria-hidden className={`h-3.5 w-1 ${edgeMark[o]}`} />{o === "external" ? "External technology" : shortOwner[o]}</li>
          ))}
        </ul>
      }
      notice="A conceptual, functional view. It does not show exact ROS nodes, topics, wiring or message paths."
      recorded="Camera processing moved to the Raspberry Pi, and SLAM ran locally after latency was measured. The perception model was a teammate's work."
    >
      <div role="group" aria-label="Highlight" className="flex flex-wrap gap-px border border-[#323a40] bg-[#323a40] md:w-fit">
        {Object.keys(views).map((v) => (
          <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)} className="min-h-11 grow bg-[#171b1f] px-4 text-sm font-medium transition-colors hover:bg-[#262d32] aria-pressed:bg-ceramic aria-pressed:text-carbon">{v}</button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_21.5rem]">
        <div className="relative space-y-3 lg:h-[34rem] lg:space-y-0">
          <div aria-hidden className="hidden lg:block">
            {archGroups.map(({ id, frame: [left, top, width, height] }) => (
              <div key={id} className={`panel absolute ${node.group === id ? "border-titanium!" : ""}`} style={{ left: percent(left), top: percent(top), width: percent(width), height: percent(height) }} />
            ))}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
              {archEdges.map((e) => {
                const active = e.from === node.id || e.to === node.id;
                return <polyline key={e.from + e.to} points={e.path.join(" ")} vectorEffect="non-scaling-stroke" strokeWidth={active ? 2.5 : 1.5} className={`fill-none ${active ? "flow stroke-signal" : "stroke-[#5d686e]"}`} />;
              })}
            </svg>
            {archEdges.map((e) => {
              const [x, y] = e.path[e.path.length - 1];
              const active = e.from === node.id || e.to === node.id;
              return (
                <svg key={e.from + e.to} viewBox="0 0 10 10" className={`absolute size-3 ${active ? "fill-signal" : "fill-[#8b979d]"}`} style={{ left: percent(x), top: percent(y), transform: `translate(-50%, -50%) rotate(${heading(e.path.slice(-2) as [number, number][])}deg) translate(-50%, 0)` }}>
                  <path d="M0 0l10 5-10 5z" />
                </svg>
              );
            })}
          </div>

          {archGroups.map((g) => (
            <div key={g.id} className="panel p-3 max-lg:relative lg:static lg:border-0 lg:bg-transparent lg:p-0">
              <h3 className="font-body text-sm leading-normal font-medium tracking-normal text-muted-dark lg:absolute lg:top-(--t) lg:left-(--l)" style={{ "--t": `calc(${g.frame[1]}% + 0.9rem)`, "--l": `calc(${g.frame[0]}% + 1rem)` } as CSSProperties}>{g.name}</h3>
              <ul className="mt-2 grid grid-cols-2 gap-2 lg:contents">
                {archNodes.filter((n) => n.group === g.id).map((n) => {
                  const selected = n === node;
                  const shown = views[view](n);
                  return (
                    <li key={n.id} style={{ "--x": percent(n.x), "--y": percent(n.y), "--w": n.group === "safety" ? "30%" : n.group === "acting" ? "16%" : "19%" } as CSSProperties} className="lg:absolute lg:top-(--y) lg:left-(--x) lg:w-(--w) lg:-translate-1/2">
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => select(n.id)}
                        className={`relative flex min-h-16 w-full items-center gap-2.5 border py-2 pr-2 pl-3.5 text-left transition-colors ${
                          selected ? "border-signal bg-signal text-carbon"
                          : !shown ? "border-dashed border-[#3a4349] bg-[#12161a] text-[#8b979d] hover:text-ceramic"
                          : linked.has(n.id) ? "border-signal bg-[#262d32] hover:bg-[#30383e]"
                          : "border-[#4a555b] bg-[#20262b] hover:border-titanium hover:bg-[#2a3238]"}`}
                      >
                        <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${selected ? "bg-carbon" : edgeMark[n.owner]} ${shown ? "" : "opacity-40"}`} />
                        <NodeIcon id={n.id} />
                        <span>
                          <span className="block text-sm leading-tight font-medium">{n.name}</span>
                          <span className={`block text-xs ${selected ? "" : "text-muted-dark"}`}>{shortOwner[n.owner]}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div ref={panel} aria-live="polite" className="panel flex scroll-m-4 flex-col gap-4 border-t-4 border-t-signal p-5">
          <div>
            <div className="flex items-start gap-3">
              <NodeIcon id={node.id} className="mt-0.5 size-7 text-signal" />
              <h3 className="font-display text-2xl leading-tight font-normal tracking-normal">{node.name}</h3>
            </div>
            <div className="mt-3"><OwnershipTag owner={node.owner} /></div>
          </div>
          <p>{node.purpose}</p>
          <div className="border-l-2 border-signal pl-3.5">
            <p className="text-sm text-muted-dark">My part</p>
            <p>{node.mine}</p>
          </div>
          {inputs.length + outputs.length > 0 && (
            <dl className="divide-y divide-[#323a40] border-y border-[#323a40] text-sm">
              {inputs.map((e) => <div key={e.from} className="grid grid-cols-[3.2rem_1fr] py-2"><dt className="text-muted-dark">From</dt><dd>{byId[e.from].name}<span className="block text-mint">{e.label}</span></dd></div>)}
              {outputs.map((e) => <div key={e.to} className="grid grid-cols-[3.2rem_1fr] py-2"><dt className="text-muted-dark">To</dt><dd>{byId[e.to].name}<span className="block text-mint">{e.label}</span></dd></div>)}
            </dl>
          )}
          {node.incidents.length > 0 && (
            <div>
              <p className="text-sm text-muted-dark">Black Box records</p>
              <ul className="mt-1 space-y-1.5">{node.incidents.map((id) => <li key={id}><Link className="link" href={`/black-box#${id}`}>{incidentById(id).title}</Link></li>)}</ul>
            </div>
          )}
          <div>
            <p className="text-sm text-muted-dark">Skills</p>
            <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">{node.skills.map((id) => <li key={id}><Link className="link" href={`/skills#${id}`}>{skills.find((s) => s.id === id)!.name}</Link></li>)}</ul>
          </div>
        </div>
      </div>
    </Instrument>
  );
}
