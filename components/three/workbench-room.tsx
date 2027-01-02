"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Instrument } from "@/components/ui/instrument";
import { projects } from "@/content/projects";
import { stations } from "@/content/stations";
import { stationLabel } from "@/lib/labels";
import type { StationId } from "@/lib/types";
import poster from "@/public/images/concept/workbench-room.webp";
import type { Room } from "./room-scene";

type Phase = "closed" | "loading" | "ready" | "failed";
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const views: { name: string; path: string; act: (room: Room) => void }[] = [
  { name: "Turn left", path: "M3 8a5 5 0 1 0 2-4M5.500 1v3.500H9", act: (r) => r.turn(-Math.PI / 8) },
  { name: "Turn right", path: "M13 8a5 5 0 1 1-2-4M10.500 1v3.500H7", act: (r) => r.turn(Math.PI / 8) },
  { name: "Zoom in", path: "M8 3v10M3 8h10", act: (r) => r.zoom(1.35) },
  { name: "Zoom out", path: "M3 8h10", act: (r) => r.zoom(1 / 1.35) },
];

/** Optional 3D view. Three.js and the models are fetched only after the visitor asks for them. */
const count = (id: StationId) => {
  const n = projects.filter((p) => p.station === id).length;
  return n === 1 ? "1 project" : `${n} projects`;
};

export function WorkbenchRoom() {
  const [phase, setPhase] = useState<Phase>("closed");
  const [station, setStation] = useState<StationId | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<Partial<Record<StationId, HTMLSpanElement | null>>>({});
  const room = useRef<Room | null>(null);
  const open = phase === "loading" || phase === "ready";

  useEffect(() => {
    if (!open) return;
    let gone = false;
    const fail = () => { if (!gone) setPhase("failed"); };
    import("./room-scene")
      .then(({ createRoom }) => createRoom({
        canvas: canvas.current!,
        base,
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
        onPick: setStation,
        onLost: fail,
        onFrame: (positions) => {
          for (const { id } of stations) {
            const label = labels.current[id];
            if (label) label.style.transform = `translate(${positions[id].x}px, ${positions[id].y}px) translate(-50%, -100%)`;
          }
        },
      }))
      .then((created) => {
        if (gone) return created.dispose();
        room.current = created;
        setPhase("ready");
      })
      .catch(fail);
    return () => {
      gone = true;
      room.current?.dispose();
      room.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (phase === "ready") room.current?.select(station);
  }, [phase, station]);

  const shown = stations.find((s) => s.id === station);
  const options: [StationId | null, string][] = [[null, "Whole room"], ...stations.map((s): [StationId, string] => [s.id, stationLabel[s.id]])];

  return (
    <Instrument
      title="The room in 3D"
      heading="h2"
      subtitle="Five stations. Pick one to see the projects built there."
      notice="Stylised, generic props. They are not project CAD, scans or the actual hardware."
    >
      <div ref={stage} tabIndex={-1} className="outline-none">
      {!open ? (
        <div className="panel relative overflow-hidden">
          <img src={poster.src} width={1600} height={760} alt="Rendered workshop with five stations: a small robot arena, an automation bay, a wall rig with two winches, an electronics bench and a desk with screens." className="aspect-[4/3] w-full object-cover sm:aspect-[2/1] lg:aspect-[2.1/1]" />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#323a40] p-4 sm:p-5">
            {phase === "failed"
              ? <p role="alert">The 3D view could not start in this browser. Every station and project is listed below.</p>
              : <><button type="button" className="key key-primary" onClick={() => { setPhase("loading"); stage.current?.focus(); }}>Open the 3D room</button><p className="text-sm text-muted-dark">Loads about 0.6 MB. Everything in it is also listed below.</p></>}
          </div>
        </div>
      ) : (
        <>
          <div role="group" aria-label="Station" className="on-dark mb-4 flex flex-wrap bg-transparent! pt-px pl-px">
            {options.map(([id, name]) => <button key={name} type="button" className="seg" aria-pressed={station === id} onClick={() => setStation(id)}>{name}</button>)}
          </div>
          <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
            <div className="panel relative aspect-square overflow-hidden sm:aspect-[3/2] xl:aspect-auto xl:min-h-[36rem]">
              <canvas ref={canvas} role="img" aria-label={`3D workshop, showing ${shown ? stationLabel[shown.id] : "the whole room"}.`} className="absolute inset-0 size-full cursor-grab" />
              {stations.map(({ id }) => (
                <span key={id} aria-hidden ref={(el) => { labels.current[id] = el; }} className={`pointer-events-none absolute top-0 left-0 border-b-2 bg-[#101316]/85 px-2.5 py-1 text-sm font-medium whitespace-nowrap ${phase === "ready" ? "" : "invisible"} ${station === id ? "border-signal" : `border-titanium ${station ? "invisible" : "max-sm:invisible"}`}`}>{stationLabel[id]}</span>
              ))}
              {phase === "loading" && <p className="absolute inset-0 grid place-items-center text-muted-dark">Loading the room</p>}
              <div role="group" aria-label="View" className="absolute right-3 bottom-3 flex">
                {views.map((v) => (
                  <button key={v.name} type="button" aria-label={v.name} title={v.name} disabled={phase !== "ready"} className="key -ml-px size-11 p-0!" onClick={() => room.current && v.act(room.current)}>
                    <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-none stroke-current" strokeWidth={1.7}><path d={v.path} /></svg>
                  </button>
                ))}
              </div>
            </div>
            <div className="panel flex flex-col p-5 sm:p-6">
              <div aria-live="polite">
                <h3 className="font-display text-2xl leading-tight font-medium tracking-tight">{phase === "loading" ? "Loading the room" : shown ? stationLabel[shown.id] : "Whole room"}</h3>
                <p className="mt-2 text-muted-dark">{shown ? shown.about : "Five benches, sorted by the kind of engineering done there. Pick one to see its projects."}</p>
              </div>
              {shown ? (
                <>
                  <ul className="mt-5 divide-y divide-[#323a40] border-y border-[#323a40]">
                    {projects.filter((p) => p.station === shown.id).map((p) => (
                      <li key={p.slug}>
                        <Link href={`/projects/${p.slug}`} className="group block py-3">
                          <span className="block leading-snug font-medium decoration-signal decoration-2 underline-offset-4 group-hover:underline">{p.title}</span>
                          <span className="mt-1 block text-sm leading-snug">{p.preview?.challenge ?? p.summary}</span>
                          <span className="mt-1 block text-sm text-muted-dark">{p.status}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="key mt-6 xl:mt-auto" onClick={() => setStation(null)}>Back to the whole room</button>
                </>
              ) : (
                <>
                  <ul className="mt-5 divide-y divide-[#323a40] border-y border-[#323a40]">
                    {stations.map(({ id, about }) => (
                      <li key={id}>
                        <button type="button" className="group block w-full cursor-pointer py-3 text-left" onClick={() => setStation(id)}>
                          <span className="flex justify-between gap-4 leading-snug"><span className="font-medium decoration-signal decoration-2 underline-offset-4 group-hover:underline">{stationLabel[id]}</span><span className="text-sm text-muted-dark">{count(id)}</span></span>
                          <span className="mt-1 block text-sm leading-snug text-muted-dark">{about}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                <p className="mt-5 text-sm text-muted-dark xl:mt-auto xl:pt-5">Drag to turn the room. Pinch, or hold Ctrl while scrolling, to zoom.</p>
                </>
              )}
            </div>
          </div>
        </>
      )}
      </div>
    </Instrument>
  );
}
