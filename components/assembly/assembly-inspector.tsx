"use client";

import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Fader, Instrument } from "@/components/ui/instrument";
import { OwnershipTag } from "@/components/ui/ownership";
import { type Assembly, branch, isIsolated, isolate, toggleHidden } from "@/lib/assembly";
import type { AssemblyCanvas, ViewerApi } from "./assembly-canvas";
import type { ViewName } from "./camera";
import type { Model } from "./model";

type Phase = "closed" | "loading" | "ready" | "failed";

const cube = "M8 1.500 14 5v6.500L8 15l-6-3.500V5zM2 5l6 3.500L14 5M8 8.500V15";
const views: { name: ViewName; label: string; title: string; face?: string }[] = [
  { name: "iso", label: "Iso", title: "Iso (isometric) view" },
  { name: "front", label: "Front", title: "Front view", face: "M2 5l6 3.500V15l-6-3.500z" },
  { name: "side", label: "Side", title: "Side view", face: "M14 5l-6 3.500V15l6-3.500z" },
  { name: "top", label: "Top", title: "Top view", face: "M8 1.500 14 5 8 8.500 2 5z" },
];

function Icon({ path, fill }: { path: string; fill?: string }) {
  return <svg viewBox="0 0 16 16" aria-hidden className="size-4.5 fill-none stroke-current" strokeWidth={1.2} strokeLinejoin="round">{fill && <path d={fill} className="fill-signal" stroke="none" />}<path d={path} /></svg>;
}

function Tool({ label, title, children, ...button }: { label: string; title: string; children: ReactNode; disabled: boolean; onClick: () => void; "aria-pressed"?: boolean }) {
  return (
    <button type="button" aria-label={title} title={title} className="-mt-px -ml-px flex min-h-13 min-w-11 flex-col items-center justify-center gap-1 border border-[#465057] bg-[#1b2024] text-xs transition-colors hover:bg-[#2a3238] focus-visible:relative focus-visible:z-1 disabled:opacity-50 aria-pressed:bg-ceramic aria-pressed:text-carbon sm:w-14" {...button}>
      {children}{label}
    </button>
  );
}

/** Interactive 3D view of an assembly. Three.js and the model are fetched only after the visitor asks for them. */
export function AssemblyInspector({ assembly, fallback }: { assembly: Assembly; fallback: ReactNode }) {
  const { parts } = assembly;
  // Compiled out of a normal build, where a unit test keeps every model "actual".
  const test = process.env.NEXT_PUBLIC_LAB === "1" && assembly.kind === "test";
  const [phase, setPhase] = useState<Phase>("closed");
  const [viewer, setViewer] = useState<{ Canvas: typeof AssemblyCanvas; model: Model; reduced: boolean } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [explode, setExplode] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [freeTouch, setFreeTouch] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [fit, setFit] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const triad = useRef<SVGSVGElement>(null);
  const api = useRef<ViewerApi>(null);
  const faderId = useId();
  const open = phase === "loading" || phase === "ready";
  const ready = phase === "ready";

  const fail = useCallback(() => setPhase("failed"), []);
  const loaded = useCallback(() => setPhase("ready"), []);
  useEffect(() => {
    if (!open) return;
    let gone = false;
    let model: Model | undefined;
    import("./assembly-canvas")
      .then(async ({ AssemblyCanvas, loadModel }) => {
        model = await loadModel(assembly);
        if (gone) return model.dispose();
        setViewer({ Canvas: AssemblyCanvas, model, reduced: matchMedia("(prefers-reduced-motion: reduce)").matches });
      })
      .catch((error) => {
        console.warn(error);
        if (!gone) fail();
      });
    return () => {
      gone = true;
      setViewer(null);
      model?.dispose();
    };
  }, [open, assembly, fail]);

  const part = parts.find((p) => p.node === selected);
  const isolated = !!selected && isIsolated(parts, hidden, selected);
  // Alone in the view, a component keeps its own colours.
  const highlighted = useMemo(() => (selected && !isolated ? branch(parts, selected) : []), [parts, selected, isolated]);
  const refit = () => setFit((n) => n + 1);
  const showAll = () => { setHidden(new Set()); refit(); };

  const keys: Record<string, (v: ViewerApi) => void> = {
    ArrowLeft: (v) => v.turn(-Math.PI / 12, 0),
    ArrowRight: (v) => v.turn(Math.PI / 12, 0),
    ArrowUp: (v) => v.turn(0, -Math.PI / 12),
    ArrowDown: (v) => v.turn(0, Math.PI / 12),
    "Shift+ArrowLeft": (v) => v.pan(-40, 0),
    "Shift+ArrowRight": (v) => v.pan(40, 0),
    "Shift+ArrowUp": (v) => v.pan(0, 40),
    "Shift+ArrowDown": (v) => v.pan(0, -40),
    "+": (v) => v.zoom(1.25),
    "=": (v) => v.zoom(1.25),
    "-": (v) => v.zoom(0.8),
    "0": refit,
  };
  function onKeyDown(e: KeyboardEvent) {
    if (e.target !== e.currentTarget || e.ctrlKey || e.metaKey || e.altKey || !api.current) return;
    const act = keys[e.shiftKey && e.key.startsWith("Arrow") ? `Shift+${e.key}` : e.key];
    if (!act) return;
    e.preventDefault();
    act(api.current);
  }

  const tree = (parent: string | undefined): ReactNode => {
    const rows = parts.filter((p) => p.parent === parent);
    return rows.length > 0 && (
      <ul className={parent ? "ml-5 border-l border-[#465057]" : ""}>
        {rows.map((p) => {
          const off = hidden.has(p.node);
          return (
            <li key={p.node}>
              <div className={`flex border-l-4 ${selected === p.node ? "border-signal bg-[#2a3238]" : "border-transparent hover:bg-[#20262b]"}`}>
                <button type="button" aria-pressed={selected === p.node} className={`min-h-11 min-w-0 flex-1 px-3 py-2 text-left leading-snug focus-visible:-outline-offset-3 ${selected === p.node ? "font-medium" : ""} ${off ? "text-muted-dark line-through" : ""}`} onClick={() => setSelected(selected === p.node ? null : p.node)}>{p.name}</button>
                <button type="button" aria-label={`${off ? "Show" : "Hide"} ${p.name}`} title={off ? "Show" : "Hide"} className={`grid w-11 shrink-0 place-items-center focus-visible:-outline-offset-3 ${off ? "text-muted-dark" : ""}`} onClick={() => setHidden(toggleHidden(parts, hidden, p.node))}>
                  <Icon path={`M1 8s2.500-4.500 7-4.500S15 8 15 8s-2.500 4.500-7 4.500S1 8 1 8zM8 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4${off ? "M2.500 14l11-12" : ""}`} />
                </button>
              </div>
              {tree(p.node)}
            </li>
          );
        })}
      </ul>
    );
  };

  if (phase === "failed") {
    return (
      <>
        <p role="alert" className="mb-4 border-l-4 border-signal pl-4">The 3D model could not start in this browser. The same assembly is shown without 3D.</p>
        {fallback}
      </>
    );
  }

  return (
    <Instrument title={assembly.title} subtitle={assembly.subtitle} noticeTitle={test ? "Test geometry" : "About this model"} notice={assembly.notice}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="panel min-w-0">
          <div
            ref={stage}
            role="application"
            aria-label={`3D model of ${assembly.title}. Arrow keys turn it, Shift with arrow keys moves it, plus and minus zoom, 0 fits it to the view.`}
            tabIndex={ready ? 0 : -1}
            onKeyDown={onKeyDown}
            className="relative h-[58svh] max-h-[34rem] min-h-80 cursor-grab overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#2b343a,#14181b_70%)] focus-visible:-outline-offset-3 active:cursor-grabbing lg:h-[36rem] lg:max-h-none"
          >
            {viewer && (
              <div className="absolute inset-0">
                <viewer.Canvas
                  ref={api}
                  {...{ hidden, highlighted, explode, wireframe, freeTouch, fit, triad }}
                  model={viewer.model}
                  reduced={viewer.reduced}
                  onPick={setSelected}
                  onReady={loaded}
                  onLost={fail}
                />
              </div>
            )}
            {test && <p className="pointer-events-none absolute top-3 left-3 border-2 border-signal bg-[#101316] px-2.5 py-1 text-sm font-medium">Test geometry, not a project part</p>}
            {phase === "closed" && (
              <div className="absolute inset-0 grid cursor-default place-content-center justify-items-center gap-3 p-6 text-center">
                <button type="button" className="key key-primary" onClick={() => { setPhase("loading"); stage.current?.focus(); }}>Open the 3D model</button>
                <p className="text-sm text-muted-dark">The model loads only when you open it.</p>
              </div>
            )}
            {phase === "loading" && <p role="status" className="absolute inset-0 grid place-items-center text-muted-dark">Loading the model</p>}
            <svg ref={triad} viewBox="-36 -36 72 72" aria-hidden className={`pointer-events-none absolute bottom-2 left-2 size-18 ${ready ? "" : "invisible"}`}>
              {[["X", "stroke-signal"], ["Y", "stroke-mint"], ["Z", "stroke-ceramic"]].map(([name, stroke]) => (
                <g key={name}>
                  <line className={stroke} strokeWidth={2} />
                  <text textAnchor="middle" dominantBaseline="central" className="fill-ceramic font-mono text-[11px]">{name}</text>
                </g>
              ))}
            </svg>
            <div role="group" aria-label="View controls" className="absolute right-3 bottom-3 flex">
              <button type="button" aria-pressed={freeTouch} disabled={!ready} className="key mr-3 hidden px-3! aria-pressed:bg-ceramic aria-pressed:text-carbon any-pointer-coarse:inline-flex" onClick={() => setFreeTouch(!freeTouch)}>Full touch</button>
              <button type="button" aria-label="Zoom out" title="Zoom out" disabled={!ready} className="key size-11 p-0!" onClick={() => api.current?.zoom(0.75)}><Icon path="M3 8h10" /></button>
              <button type="button" aria-label="Zoom in" title="Zoom in" disabled={!ready} className="key -ml-px size-11 p-0!" onClick={() => api.current?.zoom(1 / 0.75)}><Icon path="M8 3v10M3 8h10" /></button>
            </div>
          </div>
          <div role="group" aria-label="Model tools" className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#323a40] p-2 sm:p-3">
            <div className="grid w-full grid-cols-4 pt-px pl-px min-[390px]:grid-cols-7 sm:flex sm:w-auto">
              {views.map((v) => <Tool key={v.name} label={v.label} title={v.title} disabled={!ready} onClick={() => api.current?.view(v.name)}><Icon path={cube} fill={v.face} /></Tool>)}
              <Tool label="Fit" title="Fit to view" disabled={!ready} onClick={refit}><Icon path="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" /></Tool>
              <Tool label="Reset" title="Reset view" disabled={!ready} onClick={() => api.current?.view("iso")}><Icon path="M3 8a5 5 0 1 0 2-4M5.500 1v3.500H9" /></Tool>
              <Tool label="Wire" title="Wire (wireframe) view" disabled={!ready} aria-pressed={wireframe} onClick={() => setWireframe(!wireframe)}><Icon path="M8 2 14.500 13.500h-13zM8 2v7.500M1.500 13.500 8 9.500l6.500 4" /></Tool>
            </div>
            <div className="flex w-full min-w-0 flex-wrap items-center gap-x-4 sm:w-auto sm:flex-1">
              <button type="button" disabled={!ready} className="key w-28 shrink-0 px-2!" onClick={() => setExplode(explode ? 0 : 1)}>{explode ? "Assemble" : "Explode"}</button>
              <fieldset aria-label="Explode" disabled={!ready} className="min-w-0 flex-1 basis-44 disabled:opacity-50">
                <Fader id={faderId} label="Distance" unit="%" digits={0} value={Math.round(explode * 100)} min={0} max={100} step={5} onChange={(v) => setExplode(v / 100)} />
              </fieldset>
            </div>
          </div>
          <div className="border-t border-[#323a40] px-3 py-2 text-sm text-muted-dark">
            <p className="pointer-coarse:hidden">Drag to turn. Right-drag to move. Ctrl and scroll to zoom. Click a component to select it.</p>
            <p className="hidden pointer-coarse:block">{freeTouch ? "One finger turns, two fingers zoom and move. Turn off Full touch to scroll the page from here." : "Swipe sideways to turn, up or down to scroll the page. Full touch turns it freely."}</p>
          </div>
        </div>

        <div className="panel flex min-w-0 flex-col">
          <div className="flex min-h-13 items-center justify-between border-b border-[#323a40] pl-4">
            <h4 className="font-display text-lg font-medium max-lg:hidden">Components</h4>
            <button type="button" aria-expanded={listOpen} className="min-h-13 flex-1 text-left font-display text-lg font-medium lg:hidden" onClick={() => setListOpen(!listOpen)}><span aria-hidden className="mr-2 inline-block w-3 font-mono">{listOpen ? "-" : "+"}</span>Components ({parts.length})</button>
            <button type="button" disabled={hidden.size === 0} className="min-h-13 px-4 text-sm font-medium decoration-signal decoration-2 underline-offset-4 enabled:underline disabled:cursor-default disabled:text-muted-dark" onClick={showAll}>Show all</button>
          </div>
          <div className={`py-2 lg:max-h-[24rem] lg:overflow-y-auto ${listOpen ? "" : "max-lg:hidden"}`}>{tree(undefined)}</div>
          <div aria-live="polite" className={`flex flex-1 flex-col border-[#323a40] p-4 lg:border-t ${listOpen ? "border-t" : ""}`}>
            {part ? (
              <>
                <h4 className="font-display text-xl leading-tight font-medium tracking-tight">{part.name}</h4>
                <div className="mt-2"><OwnershipTag owner={part.owner} /></div>
                {part.text && <p className="mt-3">{part.text}</p>}
                {hidden.has(part.node) && <p className="mt-3 text-sm text-muted-dark">Hidden in the model.</p>}
              </>
            ) : <p className="text-muted-dark">Select a component in the model or the list.</p>}
          </div>
          {part && (
            <div className="grid grid-cols-2 gap-3 p-4 pt-0">
              <button type="button" disabled={!ready || (parts.length > 1 && hidden.has(part.node))} aria-pressed={isolated} className="key px-2! aria-pressed:bg-ceramic aria-pressed:text-carbon" onClick={() => { if (isolated) return showAll(); setHidden(isolate(parts, part.node)); refit(); }}>Isolate</button>
              <button type="button" disabled={!ready} className="key px-2!" onClick={() => setHidden(toggleHidden(parts, hidden, part.node))}>{hidden.has(part.node) ? "Show" : "Hide"}</button>
            </div>
          )}
        </div>
      </div>
    </Instrument>
  );
}
